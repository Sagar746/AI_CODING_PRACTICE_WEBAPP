from collections.abc import Iterator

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


def test_logout_revokes_access_token(client: TestClient) -> None:
    response = client.post("/auth/logout")

    assert response.status_code == 200
    assert response.json() == {"message": "Logged out successfully."}
    assert client.get("/auth/me").status_code == 401


def test_logout_requires_authentication(client: TestClient) -> None:
    client.headers.pop("Authorization")
    response = client.post("/auth/logout")

    assert response.status_code == 401


def test_delete_account_removes_user_and_exercises(client: TestClient) -> None:
    with Session(main.engine) as session:
        user = session.query(User).one()
        session.add(
            Exercise(
                user_id=user.id,
                title="Test exercise",
                topic="Testing",
                question="What is a test?",
            )
        )
        session.commit()

    response = client.delete("/auth/me")

    assert response.status_code == 204
    assert response.content == b""
    assert client.get("/auth/me").status_code == 401
    with Session(main.engine) as session:
        assert session.query(User).count() == 0
        assert session.query(Exercise).count() == 0


def test_delete_account_requires_authentication(client: TestClient) -> None:
    client.headers.pop("Authorization")

    response = client.delete("/auth/me")

    assert response.status_code == 401
