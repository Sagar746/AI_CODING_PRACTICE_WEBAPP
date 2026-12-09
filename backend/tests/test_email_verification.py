import re
import smtplib
from collections.abc import Iterator
from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from resend.exceptions import ResendError
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app import main
from app.database import Base, User

REGISTER_BODY = {
    "username": "tester",
    "email": "tester@example.com",
    "password": "secure-password",
    "confirm_password": "secure-password",
}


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
    monkeypatch.delenv("APP_ENV", raising=False)
    monkeypatch.delenv("VERIFICATION_RESEND_SECONDS", raising=False)
    for name in (
        "RESEND_API_KEY",
        "RESEND_FROM_EMAIL",
        "SMTP_HOST",
        "SMTP_PORT",
        "SMTP_USERNAME",
        "SMTP_PASSWORD",
        "SMTP_FROM",
    ):
        monkeypatch.delenv(name, raising=False)

    with TestClient(main.app) as test_client:
        yield test_client

    test_engine.dispose()


@pytest.fixture
def sent_emails(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> list[dict[str, object]]:
    calls: list[dict[str, object]] = []

    def fake_send(params: dict[str, object]) -> dict[str, str]:
        calls.append(params)
        return {"id": "test-email-id"}

    monkeypatch.setattr(main.resend.Emails, "send", fake_send)
    monkeypatch.setenv("RESEND_API_KEY", "test-api-key")
    monkeypatch.setenv("RESEND_FROM_EMAIL", "Practice <hello@example.com>")
    return calls


def _code_from_email(params: dict[str, object]) -> str:
    text_body = params["text"]
    assert isinstance(text_body, str)
    match = re.search(r"verification code is: (\d{6})", text_body)
    assert match is not None
    return match.group(1)


def _add_user(
    code: str | None = "123456",
    *,
    expires_in_minutes: int = 10,
    attempts: int = 0,
    verified: bool = False,
) -> None:
    with Session(main.engine) as session:
        session.add(
            User(
                username="tester",
                email="tester@example.com",
                is_verified=verified,
                verification_token_hash=(
                    main._hash_verification_code("tester@example.com", code)
                    if code
                    else None
                ),
                verification_expires_at=main._now()
                + timedelta(minutes=expires_in_minutes),
                verification_attempts=attempts,
                verification_sent_at=main._now() - timedelta(minutes=5),
            )
        )
        session.commit()


def _verify(client: TestClient, code: str):
    return client.post(
        "/auth/verify-code",
        json={"email": "tester@example.com", "code": code},
    )


def test_registration_emails_a_code_and_verifies_it(
    client: TestClient,
    sent_emails: list[dict[str, object]],
) -> None:
    response = client.post("/auth/register", json=REGISTER_BODY)

    assert response.status_code == 201
    assert response.json()["verification_code"] is None
    assert len(sent_emails) == 1
    assert sent_emails[0]["from"] == "Practice <hello@example.com>"
    assert sent_emails[0]["to"] == ["tester@example.com"]
    assert "verification code" in str(sent_emails[0]["html"]).lower()
    code = _code_from_email(sent_emails[0])

    login_before = client.post(
        "/auth/login",
        json={"email": "tester@example.com", "password": "secure-password"},
    )
    assert login_before.status_code == 403

    wrong = "000000" if code != "000000" else "111111"
    wrong_response = _verify(client, wrong)
    assert wrong_response.status_code == 400
    assert wrong_response.json() == {"detail": "Incorrect code. Please try again."}

    verify_response = _verify(client, code)
    assert verify_response.status_code == 200
    assert verify_response.json() == {"message": "Email verified successfully."}

    replay_response = _verify(client, code)
    assert replay_response.status_code == 400
    assert replay_response.json() == {"detail": "Invalid or expired code."}

    login_after = client.post(
        "/auth/login",
        json={"email": "tester@example.com", "password": "secure-password"},
    )
    assert login_after.status_code == 200


def test_registration_returns_the_code_when_email_is_not_configured(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("RESEND_API_KEY", raising=False)
    monkeypatch.delenv("RESEND_FROM_EMAIL", raising=False)

    response = client.post("/auth/register", json=REGISTER_BODY)

    assert response.status_code == 201
    code = response.json()["verification_code"]
    assert isinstance(code, str) and re.fullmatch(r"\d{6}", code)
    assert _verify(client, code).status_code == 200


def test_verify_code_rejects_a_badly_formatted_code(client: TestClient) -> None:
    response = _verify(client, "12ab")

    assert response.status_code == 400
    assert response.json() == {"detail": "Enter the 6-digit code."}


def test_verify_code_rejects_an_unknown_email(client: TestClient) -> None:
    response = _verify(client, "123456")

    assert response.status_code == 400
    assert response.json() == {"detail": "Invalid or expired code."}


def test_verify_code_rejects_an_expired_code(client: TestClient) -> None:
    _add_user("123456", expires_in_minutes=-1)

    response = _verify(client, "123456")

    assert response.status_code == 400
    assert response.json() == {"detail": "This code has expired. Request a new one."}


def test_verify_code_locks_after_too_many_wrong_attempts(client: TestClient) -> None:
    _add_user("123456")

    for _ in range(main.MAX_CODE_ATTEMPTS):
        assert _verify(client, "000000").status_code == 400

    locked = _verify(client, "123456")
    assert locked.status_code == 429
    assert locked.json() == {"detail": "Too many wrong attempts. Request a new code."}


def test_resend_sends_a_new_code_that_works(
    client: TestClient,
    sent_emails: list[dict[str, object]],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    client.post("/auth/register", json=REGISTER_BODY)
    monkeypatch.setenv("VERIFICATION_RESEND_SECONDS", "0")

    response = client.post(
        "/auth/resend-verification",
        json={"email": "tester@example.com"},
    )

    assert response.status_code == 200
    assert len(sent_emails) == 2
    assert _verify(client, _code_from_email(sent_emails[1])).status_code == 200


def test_resend_and_register_wait_for_the_cooldown(
    client: TestClient,
    sent_emails: list[dict[str, object]],
) -> None:
    client.post("/auth/register", json=REGISTER_BODY)

    resend_response = client.post(
        "/auth/resend-verification",
        json={"email": "tester@example.com"},
    )
    register_again = client.post("/auth/register", json=REGISTER_BODY)

    assert resend_response.status_code == 429
    assert resend_response.json()["detail"].startswith("Please wait")
    assert register_again.status_code == 429
    assert len(sent_emails) == 1


def test_resend_does_nothing_for_unknown_or_verified_accounts(
    client: TestClient,
    sent_emails: list[dict[str, object]],
) -> None:
    _add_user(None, verified=True)

    unknown = client.post(
        "/auth/resend-verification",
        json={"email": "nobody@example.com"},
    )
    verified = client.post(
        "/auth/resend-verification",
        json={"email": "tester@example.com"},
    )

    assert unknown.status_code == 200
    assert verified.status_code == 200
    assert unknown.json() == verified.json()
    assert sent_emails == []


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

    response = client.post("/auth/register", json=REGISTER_BODY)

    assert response.status_code == 503
    assert response.json() == {
        "detail": "Unable to send the verification email."
    }


class FakeSMTP:
    instances: list["FakeSMTP"] = []
    fail_login = False

    def __init__(self, host: str, port: int, timeout: int | None = None) -> None:
        self.host = host
        self.port = port
        self.started_tls = False
        self.logged_in: tuple[str, str] | None = None
        self.messages: list[object] = []
        FakeSMTP.instances.append(self)

    def __enter__(self) -> "FakeSMTP":
        return self

    def __exit__(self, *args: object) -> bool:
        return False

    def starttls(self, context=None) -> None:
        self.started_tls = True

    def login(self, username: str, password: str) -> None:
        if FakeSMTP.fail_login:
            raise smtplib.SMTPAuthenticationError(535, b"bad credentials")
        self.logged_in = (username, password)

    def send_message(self, message: object) -> None:
        self.messages.append(message)


@pytest.fixture
def smtp(monkeypatch: pytest.MonkeyPatch, client: TestClient) -> type[FakeSMTP]:
    FakeSMTP.instances = []
    FakeSMTP.fail_login = False
    monkeypatch.setattr(main.smtplib, "SMTP", FakeSMTP)
    monkeypatch.setenv("SMTP_HOST", "smtp.gmail.com")
    monkeypatch.setenv("SMTP_USERNAME", "sender@gmail.com")
    monkeypatch.setenv("SMTP_PASSWORD", "app-password")
    return FakeSMTP


def test_registration_emails_the_code_through_gmail_smtp(
    client: TestClient,
    smtp: type[FakeSMTP],
) -> None:
    response = client.post("/auth/register", json=REGISTER_BODY)

    assert response.status_code == 201
    assert response.json()["verification_code"] is None
    assert len(smtp.instances) == 1
    server = smtp.instances[0]
    assert (server.host, server.port) == ("smtp.gmail.com", 587)
    assert server.started_tls is True
    assert server.logged_in == ("sender@gmail.com", "app-password")

    message = server.messages[0]
    assert message["To"] == "tester@example.com"
    assert message["From"] == "sender@gmail.com"
    body = message.get_body(preferencelist=("plain",)).get_content()
    match = re.search(r"verification code is: (\d{6})", body)
    assert match is not None
    assert _verify(client, match.group(1)).status_code == 200


def test_smtp_is_used_instead_of_resend_when_both_are_configured(
    client: TestClient,
    smtp: type[FakeSMTP],
    sent_emails: list[dict[str, object]],
) -> None:
    response = client.post("/auth/register", json=REGISTER_BODY)

    assert response.status_code == 201
    assert len(smtp.instances) == 1
    assert sent_emails == []


def test_smtp_login_failure_returns_service_unavailable(
    client: TestClient,
    smtp: type[FakeSMTP],
) -> None:
    smtp.fail_login = True

    response = client.post("/auth/register", json=REGISTER_BODY)

    assert response.status_code == 503
    assert response.json() == {"detail": "Unable to send the verification email."}


def test_failed_email_does_not_block_an_immediate_retry(
    client: TestClient,
    smtp: type[FakeSMTP],
) -> None:
    smtp.fail_login = True
    first = client.post("/auth/register", json=REGISTER_BODY)
    smtp.fail_login = False
    second = client.post("/auth/register", json=REGISTER_BODY)

    assert first.status_code == 503
    assert second.status_code == 201
