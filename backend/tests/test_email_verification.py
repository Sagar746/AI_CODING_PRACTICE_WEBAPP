from collections.abc import Iterator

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

    with TestClient(main.app) as test_client:
        yield test_client

    test_engine.dispose()


def test_registration_and_login_work_without_email_verification(
    client: TestClient,
) -> None:
    register = client.post(
        "/auth/register",
        json={
            "username": "tester",
            "email": "tester@example.com",
            "password": "secure-password",
            "confirm_password": "secure-password",
        },
    )

    assert register.status_code == 201
    assert register.json() == {
        "message": "Account created successfully.",
        "verification_code": None,
    }

    login = client.post(
        "/auth/login",
        json={"email": "tester@example.com", "password": "secure-password"},
    )
    assert login.status_code == 200
    assert login.json()["access_token"]

    with Session(main.engine) as session:
        user = session.query(User).filter_by(email="tester@example.com").one()
        assert user.is_verified is True
        assert user.verification_token_hash is None


@pytest.mark.parametrize(
    ("email", "password", "confirm_password"),
    [
        ("not-an-email", "secure-password", "secure-password"),
        ("tester@example.com", "123", "123"),
        ("tester@example.com", "secure-password", "different-password"),
    ],
)
def test_registration_rejects_invalid_email_or_password(
    client: TestClient,
    email: str,
    password: str,
    confirm_password: str,
) -> None:
    response = client.post(
        "/auth/register",
        json={
            "username": "tester",
            "email": email,
            "password": password,
            "confirm_password": confirm_password,
        },
    )

    assert response.status_code == 422


def test_duplicate_verified_account_is_rejected(client: TestClient) -> None:
    body = {
        "username": "tester",
        "email": "tester@example.com",
        "password": "secure-password",
        "confirm_password": "secure-password",
    }
    assert client.post("/auth/register", json=body).status_code == 201
    response = client.post("/auth/register", json=body)

    assert response.status_code == 409
