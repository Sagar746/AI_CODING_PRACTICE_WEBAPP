import json
from collections.abc import Iterator

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app import main
from app.database import Base, User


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
    assert response.json() == exercise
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
