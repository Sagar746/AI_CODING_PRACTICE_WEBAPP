from collections.abc import Iterator
from datetime import timedelta
from urllib.parse import parse_qs, urlsplit

import pytest
from fastapi.testclient import TestClient
from resend.exceptions import ResendError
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


def _token_from_email(params: dict[str, object]) -> str:
    text_body = params["text"]
    assert isinstance(text_body, str)
    verification_url = next(
        line
        for line in text_body.splitlines()
        if "/auth/verify-email?" in line
    )
    return parse_qs(urlsplit(verification_url).query)["token"][0]


def test_registration_sends_and_verifies_email(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls: list[dict[str, object]] = []

    def fake_send(params: dict[str, object]) -> dict[str, str]:
        calls.append(params)
        return {"id": "test-email-id"}

    monkeypatch.setattr(main.resend.Emails, "send", fake_send)
    monkeypatch.setenv("RESEND_API_KEY", "test-api-key")
    monkeypatch.setenv("RESEND_FROM_EMAIL", "Practice <hello@example.com>")

    response = client.post(
        "/auth/register",
        json={
            "username": "tester",
            "email": "tester@example.com",
            "password": "secure-password",
            "confirm_password": "secure-password",
        },
    )

    assert response.status_code == 201
    assert response.json()["verification_url"] is None
    assert len(calls) == 1
    assert calls[0]["from"] == "Practice <hello@example.com>"
    assert calls[0]["to"] == ["tester@example.com"]
    assert "verify your email" in str(calls[0]["html"]).lower()

    verify_response = client.get(
        "/auth/verify-email",
        params={"token": _token_from_email(calls[0])},
    )
    assert verify_response.status_code == 200
    assert verify_response.json() == {
        "message": "Email verified successfully."
    }
    replay_response = client.get(
        "/auth/verify-email",
        params={"token": _token_from_email(calls[0])},
    )
    assert replay_response.status_code == 400
    assert replay_response.json() == {
        "detail": "Invalid or already used verification token."
    }


def test_verify_email_rejects_invalid_token(client: TestClient) -> None:
    response = client.get(
        "/auth/verify-email",
        params={"token": "not-a-valid-token"},
    )

    assert response.status_code == 400
    assert response.json() == {
        "detail": "Invalid or already used verification token."
    }


def test_verify_email_rejects_expired_token(client: TestClient) -> None:
    with Session(main.engine) as session:
        session.add(
            User(
                username="tester",
                email="tester@example.com",
                is_verified=False,
                verification_token_hash=main._token_hash("expired-token"),
                verification_expires_at=main._now() - timedelta(minutes=1),
            )
        )
        session.commit()

    response = client.get(
        "/auth/verify-email",
        params={"token": "expired-token"},
    )

    assert response.status_code == 400
    assert response.json() == {"detail": "Verification token has expired."}


def test_resend_verification_sends_email(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    calls: list[dict[str, object]] = []

    def fake_send(params: dict[str, object]) -> dict[str, str]:
        calls.append(params)
        return {"id": "test-email-id"}

    monkeypatch.setattr(main.resend.Emails, "send", fake_send)
    monkeypatch.setenv("RESEND_API_KEY", "test-api-key")
    monkeypatch.setenv("RESEND_FROM_EMAIL", "hello@example.com")
    with Session(main.engine) as session:
        session.add(
            User(
                username="tester",
                email="tester@example.com",
                is_verified=False,
            )
        )
        session.commit()

    response = client.post(
        "/auth/resend-verification",
        json={"email": "tester@example.com"},
    )

    assert response.status_code == 200
    assert len(calls) == 1
    verify_response = client.get(
        "/auth/verify-email",
        params={"token": _token_from_email(calls[0])},
    )
    assert verify_response.status_code == 200


def test_resend_api_failure_returns_service_unavailable(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    def failed_send(_: dict[str, object]) -> dict[str, str]:
        raise ResendError(
            401,
            "invalid_api_key",
            "Invalid API key",
            "Check the configured Resend API key.",
        )

    monkeypatch.setattr(main.resend.Emails, "send", failed_send)
    monkeypatch.setenv("RESEND_API_KEY", "invalid-api-key")
    monkeypatch.setenv("RESEND_FROM_EMAIL", "hello@example.com")

    response = client.post(
        "/auth/register",
        json={
            "username": "tester",
            "email": "tester@example.com",
            "password": "secure-password",
            "confirm_password": "secure-password",
        },
    )

    assert response.status_code == 503
    assert response.json() == {
        "detail": "Unable to send the verification email."
    }
