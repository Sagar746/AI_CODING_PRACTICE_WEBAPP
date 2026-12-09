import json
from collections.abc import Iterator
from datetime import datetime

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app import main
from app.database import Base, Exercise, User


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=test_engine)
    monkeypatch.setattr(main, "engine", test_engine)
    monkeypatch.setattr(main, "create_database_tables", lambda: None)

    with Session(test_engine) as session:
        user = User(
            username="tester",
            email="tester@example.com",
            is_verified=True,
        )
        session.add(user)
        session.commit()
        session.refresh(user)
        access_token = main._create_access_token(user)

    with TestClient(main.app) as test_client:
        test_client.headers.update(
            {"Authorization": f"Bearer {access_token}"}
        )
        yield test_client

    test_engine.dispose()


def test_generate_exercise_uses_gemini_and_returns_valid_exercise(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    exercise = {
        "title": "Count the vowels",
        "description": "Practice string iteration.",
        "instructions": "Write a function that counts vowels in a string.",
        "starter_code": "def count_vowels(text):\n    pass",
        "examples": [{"input": "hello", "output": "2"}],
        "solution": "def count_vowels(text):\n    return sum(c in 'aeiou' for c in text.lower())",
        "explanation": "Check each lowercased character against the vowels.",
    }
    calls: list[dict[str, object]] = []

    def fake_post(url: str, **kwargs: object) -> httpx.Response:
        calls.append({"url": url, **kwargs})
        return httpx.Response(
            200,
            json={
                "candidates": [
                    {
                        "content": {
                            "parts": [{"text": json.dumps(exercise)}]
                        }
                    }
                ]
            },
            request=httpx.Request("POST", url),
        )

    monkeypatch.setenv("GEMINI_API_KEY", "test-api-key")
    monkeypatch.setattr(main.httpx, "post", fake_post)

    response = client.post(
        "/exercises/generate",
        json={
            "title": "Strings",
            "topic": "String basics, String methods",
            "difficulty": "medium",
            "concepts": ["String basics", "String methods"],
        },
    )

    assert response.status_code == 200
    response_exercise = response.json()
    exercise_id = response_exercise.pop("exercise_id")
    assert response_exercise == exercise
    assert len(calls) == 1
    assert calls[0]["url"] == (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        "gemini-3.5-flash-lite:generateContent"
    )
    assert calls[0]["headers"] == {"x-goog-api-key": "test-api-key"}
    assert "String methods" in json.dumps(calls[0]["json"])
    request_payload = calls[0].get("json")
    assert isinstance(request_payload, dict)
    assert request_payload["generationConfig"] == {
        "responseMimeType": "application/json"
    }
    with Session(main.engine) as session:
        saved_exercise = session.get(Exercise, exercise_id)
        assert saved_exercise is not None
        assert saved_exercise.topic == "Strings"
        assert saved_exercise.correct_answer == exercise["solution"]


@pytest.mark.parametrize(
    ("title", "concepts"),
    [
        ("Basics", ["Variables", "Input and output", "Operators"]),
        ("Conditions", ["If statements", "Else and elif", "Comparisons"]),
        ("Loops", ["for loops", "while loops", "break and continue"]),
    ],
)
def test_generation_prompt_is_scoped_to_selected_curriculum_topic(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    title: str,
    concepts: list[str],
) -> None:
    calls: list[dict[str, object]] = []
    exercise = {
        "title": f"{title} exercise",
        "description": "Practice the selected concepts.",
        "instructions": "Complete the task using the requested concepts.",
        "starter_code": "def solve():\n    pass",
        "examples": [{"input": "1", "output": "1"}],
        "solution": "def solve():\n    return 1",
        "explanation": "Use the concepts from this level.",
    }

    def fake_post(url: str, **kwargs: object) -> httpx.Response:
        calls.append(kwargs)
        return httpx.Response(
            200,
            json={
                "candidates": [
                    {"content": {"parts": [{"text": json.dumps(exercise)}]}}
                ]
            },
            request=httpx.Request("POST", url),
        )

    monkeypatch.setenv("GEMINI_API_KEY", "test-api-key")
    monkeypatch.setattr(main.httpx, "post", fake_post)

    response = client.post(
        "/exercises/generate",
        json={
            "title": title,
            "topic": ", ".join(concepts),
            "difficulty": "easy",
            "concepts": concepts,
        },
    )

    assert response.status_code == 200
    assert len(calls) == 1
    request_payload = calls[0].get("json")
    assert isinstance(request_payload, dict)
    prompt_content = json.dumps(request_payload["contents"])
    assert title in prompt_content
    for concept in concepts:
        assert concept in prompt_content


def test_generate_exercise_requires_gemini_configuration(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

    response = client.post(
        "/exercises/generate",
        json={
            "title": "Strings",
            "topic": "String basics",
            "difficulty": "easy",
            "concepts": ["String basics"],
        },
    )

    assert response.status_code == 503
    assert "GEMINI_API_KEY" in response.json()["detail"]


def test_generate_exercise_requires_authentication(
    client: TestClient,
) -> None:
    client.headers.pop("Authorization")

    response = client.post(
        "/exercises/generate",
        json={
            "title": "Strings",
            "topic": "String basics",
            "difficulty": "easy",
            "concepts": ["String basics"],
        },
    )

    assert response.status_code == 401


@pytest.mark.parametrize(
    ("provider_status", "provider_code", "expected_detail"),
    [
        (403, "PERMISSION_DENIED", "Gemini denied this request"),
        (400, "INVALID_ARGUMENT", "INVALID_ARGUMENT"),
        (429, "RESOURCE_EXHAUSTED", "usage quota"),
    ],
)
def test_generate_exercise_reports_safe_provider_error(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    provider_status: int,
    provider_code: str,
    expected_detail: str,
) -> None:
    def fake_post(url: str, **_: object) -> httpx.Response:
        return httpx.Response(
            provider_status,
            json={
                "error": {
                    "code": provider_status,
                    "status": provider_code,
                }
            },
            request=httpx.Request("POST", url),
        )

    monkeypatch.setenv("GEMINI_API_KEY", "test-api-key")
    monkeypatch.setattr(main.httpx, "post", fake_post)

    response = client.post(
        "/exercises/generate",
        json={
            "title": "Strings",
            "topic": "String basics",
            "difficulty": "easy",
            "concepts": ["String basics"],
        },
    )

    assert response.status_code == 502
    assert expected_detail in response.json()["detail"]
    assert "test-api-key" not in response.json()["detail"]


def test_complete_exercise_persists_completion_for_owner(
    client: TestClient,
) -> None:
    with Session(main.engine) as session:
        user = session.query(User).filter(User.email == "tester@example.com").one()
        exercise = Exercise(
            user_id=user.id,
            title="Print a greeting",
            topic="Basics",
            difficulty="easy",
            question="Read a name and print a greeting.",
            correct_answer="print('Hello')",
            explanation="Use print to display text.",
        )
        session.add(exercise)
        session.commit()
        session.refresh(exercise)
        exercise_id = exercise.id

    response = client.post(
        f"/exercises/{exercise_id}/complete",
        json={"user_answer": "name = input()\nprint(f'Hello, {name}!')"},
    )

    assert response.status_code == 200
    assert response.json()["exercise_id"] == exercise_id
    assert response.json()["status"] == "completed"
    assert response.json()["is_completed"] is True
    with Session(main.engine) as session:
        completed_exercise = session.get(Exercise, exercise_id)
        assert completed_exercise is not None
        assert completed_exercise.is_completed is True
        assert completed_exercise.status == "completed"
        assert completed_exercise.attempt_count == 1
        assert completed_exercise.user_answer == "name = input()\nprint(f'Hello, {name}!')"
        assert completed_exercise.completed_at is not None


def test_complete_exercise_is_not_visible_to_another_user(
    client: TestClient,
) -> None:
    with Session(main.engine) as session:
        other_user = User(
            username="other",
            email="other@example.com",
            is_verified=True,
        )
        session.add(other_user)
        session.flush()
        exercise = Exercise(
            user_id=other_user.id,
            title="Private exercise",
            topic="Basics",
            difficulty="easy",
            question="Private question",
        )
        session.add(exercise)
        session.commit()
        exercise_id = exercise.id

    response = client.post(
        f"/exercises/{exercise_id}/complete",
        json={"user_answer": "print('done')"},
    )

    assert response.status_code == 404


def test_exercise_progress_counts_completed_exercises_by_topic_and_user(
    client: TestClient,
) -> None:
    with Session(main.engine) as session:
        user = session.query(User).filter(User.email == "tester@example.com").one()
        other_user = User(
            username="other",
            email="other@example.com",
            is_verified=True,
        )
        session.add(other_user)
        session.flush()
        session.add_all(
            [
                Exercise(
                    user_id=user.id,
                    title="First",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                ),
                Exercise(
                    user_id=user.id,
                    title="Unfinished",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                ),
                Exercise(
                    user_id=user.id,
                    title="Another topic",
                    topic="Strings",
                    difficulty="medium",
                    question="Question",
                    is_completed=True,
                ),
                Exercise(
                    user_id=other_user.id,
                    title="Private",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                ),
            ]
        )
        session.commit()

    response = client.get("/exercises/progress")

    assert response.status_code == 200
    assert response.json() == {
        "total_completed": 2,
        "topics": {"Basics": 1, "Strings": 1},
        "completed_today": 0,
        "daily_goal": 3,
        "current_streak": 0,
        "recent_submissions": [],
        "daily_goal_reminder_due": False,
        "weekly": [
            {"day": "Mon", "count": 0},
            {"day": "Tue", "count": 0},
            {"day": "Wed", "count": 0},
            {"day": "Thu", "count": 0},
            {"day": "Fri", "count": 0},
            {"day": "Sat", "count": 0},
            {"day": "Sun", "count": 0},
        ],
    }


def test_exercise_progress_counts_completions_in_current_week_by_day(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(
        main,
        "_now",
        lambda: datetime(2025, 3, 12, 12),
    )
    with Session(main.engine) as session:
        user = session.query(User).filter(User.email == "tester@example.com").one()
        other_user = User(
            username="other",
            email="other@example.com",
            is_verified=True,
        )
        session.add(other_user)
        session.flush()
        session.add_all(
            [
                Exercise(
                    user_id=user.id,
                    title=f"Monday {index}",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                    completed_at=datetime(2025, 3, 10, 9 + index),
                )
                for index in range(2)
            ]
            + [
                Exercise(
                    user_id=user.id,
                    title="Sunday",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                    completed_at=datetime(2025, 3, 16, 9),
                ),
                Exercise(
                    user_id=user.id,
                    title="Previous week",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                    completed_at=datetime(2025, 3, 9, 9),
                ),
                Exercise(
                    user_id=user.id,
                    title="Incomplete",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    completed_at=datetime(2025, 3, 11, 9),
                ),
                Exercise(
                    user_id=other_user.id,
                    title="Other user",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                    completed_at=datetime(2025, 3, 11, 9),
                ),
            ]
        )
        session.commit()

    response = client.get("/exercises/progress")

    assert response.status_code == 200
    assert response.json()["weekly"] == [
        {"day": "Mon", "count": 2},
        {"day": "Tue", "count": 0},
        {"day": "Wed", "count": 0},
        {"day": "Thu", "count": 0},
        {"day": "Fri", "count": 0},
        {"day": "Sat", "count": 0},
        {"day": "Sun", "count": 1},
    ]
    assert response.json()["completed_today"] == 0
    assert response.json()["daily_goal"] == 3
    assert response.json()["current_streak"] == 0


def test_daily_goal_can_be_updated_and_progress_counts_today(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(
        main,
        "_now",
        lambda: datetime(2025, 3, 12, 12),
    )
    with Session(main.engine) as session:
        user = session.query(User).filter(User.email == "tester@example.com").one()
        session.add_all(
            [
                Exercise(
                    user_id=user.id,
                    title=f"Today {index}",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                    completed_at=datetime(2025, 3, 12, 9 + index),
                )
                for index in range(2)
            ]
            + [
                Exercise(
                    user_id=user.id,
                    title="Yesterday",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                    completed_at=datetime(2025, 3, 11, 23),
                )
            ]
        )
        session.commit()

    update = client.put("/auth/daily-goal", json={"daily_goal": 5})
    assert update.status_code == 200
    assert update.json() == {"daily_goal": 5}

    progress = client.get("/exercises/progress")
    assert progress.status_code == 200
    assert progress.json()["completed_today"] == 2
    assert progress.json()["daily_goal"] == 5
    assert progress.json()["current_streak"] == 2


@pytest.mark.parametrize(
    ("completion_dates", "expected_streak"),
    [
        (["2025-03-10", "2025-03-11"], 2),
        (["2025-03-11", "2025-03-12"], 2),
        (["2025-03-10", "2025-03-12"], 1),
        (["2025-03-08", "2025-03-09", "2025-03-10"], 0),
    ],
)
def test_current_streak_counts_consecutive_active_days(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    completion_dates: list[str],
    expected_streak: int,
) -> None:
    monkeypatch.setattr(
        main,
        "_now",
        lambda: datetime(2025, 3, 12, 12),
    )
    with Session(main.engine) as session:
        user = session.query(User).filter(User.email == "tester@example.com").one()
        session.add_all(
            [
                Exercise(
                    user_id=user.id,
                    title=f"Completed {day}",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                    completed_at=datetime.fromisoformat(f"{day}T09:00:00"),
                )
                for day in completion_dates
            ]
        )
        session.commit()

    response = client.get("/exercises/progress")

    assert response.status_code == 200
    assert response.json()["current_streak"] == expected_streak


def test_exercise_progress_returns_five_latest_user_submissions(
    client: TestClient,
) -> None:
    with Session(main.engine) as session:
        user = session.query(User).filter(User.email == "tester@example.com").one()
        other_user = User(
            username="other",
            email="other@example.com",
            is_verified=True,
        )
        session.add(other_user)
        session.flush()
        session.add_all(
            [
                Exercise(
                    user_id=user.id,
                    title=f"Exercise {index}",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                    completed_at=datetime(2025, 3, 12, 9 + index),
                )
                for index in range(7)
            ]
            + [
                Exercise(
                    user_id=user.id,
                    title="Unfinished exercise",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    completed_at=datetime(2025, 3, 12, 23),
                ),
                Exercise(
                    user_id=other_user.id,
                    title="Another user's exercise",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                    completed_at=datetime(2025, 3, 12, 23),
                ),
            ]
        )
        session.commit()

    response = client.get("/exercises/progress")

    assert response.status_code == 200
    recent = response.json()["recent_submissions"]
    assert len(recent) == 5
    assert [item["title"] for item in recent] == [
        "Exercise 6",
        "Exercise 5",
        "Exercise 4",
        "Exercise 3",
        "Exercise 2",
    ]
    assert recent[0]["topic"] == "Basics"
    assert recent[0]["completed_at"] == "2025-03-12T15:00:00"


@pytest.mark.parametrize(
    ("now", "completed_today", "expected_reminder"),
    [
        (datetime(2025, 3, 12, 21, 59), 0, False),
        (datetime(2025, 3, 12, 22, 0), 0, True),
        (datetime(2025, 3, 12, 23, 59), 2, True),
        (datetime(2025, 3, 12, 23, 59), 3, False),
    ],
)
def test_daily_goal_reminder_is_due_only_in_last_two_hours_when_goal_is_incomplete(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    now: datetime,
    completed_today: int,
    expected_reminder: bool,
) -> None:
    monkeypatch.setattr(main, "_now", lambda: now)
    with Session(main.engine) as session:
        user = session.query(User).filter(User.email == "tester@example.com").one()
        session.add_all(
            [
                Exercise(
                    user_id=user.id,
                    title=f"Today {index}",
                    topic="Basics",
                    difficulty="easy",
                    question="Question",
                    is_completed=True,
                    completed_at=datetime(2025, 3, 12, 9 + index),
                )
                for index in range(completed_today)
            ]
        )
        session.commit()

    response = client.get("/exercises/progress")

    assert response.status_code == 200
    assert response.json()["daily_goal_reminder_due"] is expected_reminder


@pytest.mark.parametrize("daily_goal", [0, 51])
def test_daily_goal_rejects_out_of_range_values(
    client: TestClient,
    daily_goal: int,
) -> None:
    response = client.put("/auth/daily-goal", json={"daily_goal": daily_goal})

    assert response.status_code == 422


def test_topic_cannot_be_completed_beyond_15_exercises(
    client: TestClient,
) -> None:
    with Session(main.engine) as session:
        user = session.query(User).filter(User.email == "tester@example.com").one()
        completed_exercises = [
            Exercise(
                user_id=user.id,
                title=f"Completed {index}",
                topic="Basics",
                difficulty="easy",
                question="Question",
                status="completed",
                is_completed=True,
            )
            for index in range(main.EXERCISES_PER_TOPIC)
        ]
        extra_exercise = Exercise(
            user_id=user.id,
            title="One too many",
            topic="Basics",
            difficulty="easy",
            question="Question",
        )
        session.add_all([*completed_exercises, extra_exercise])
        session.commit()
        extra_exercise_id = extra_exercise.id

    response = client.post(
        f"/exercises/{extra_exercise_id}/complete",
        json={"user_answer": "print('done')"},
    )

    assert response.status_code == 409
    assert response.json()["detail"] == (
        "This topic is complete. You have solved all 15 exercises."
    )
