
import hashlib
import os
import secrets
import smtplib
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage

import bcrypt
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import RevokedToken, User, create_database_tables, engine
from app.schemas import (
    LoginResponse,
    LogoutResponse,
    RegisterResponse,
    UserCreate,
    UserLogin,
    UserResponse,
    VerificationRequest,
    VerificationResponse,
)

JWT_ALGORITHM = "HS256"
bearer_scheme = HTTPBearer(auto_error=False)


@asynccontextmanager
async def lifespan(_: FastAPI):
    create_database_tables()
    yield


app = FastAPI(
    title="AI Coding Practice API",
    description="Backend API for Python coding practice",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:5173"
    ).split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


def _now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _create_verification_token(user: User) -> str:
    token = secrets.token_urlsafe(32)
    user.verification_token_hash = _token_hash(token)
    user.verification_expires_at = _now() + timedelta(
        minutes=int(os.getenv("VERIFICATION_TOKEN_MINUTES", "30"))
    )
    return token


def _verification_url(token: str) -> str:
    backend_url = os.getenv("BACKEND_URL", "http://localhost:8000").rstrip("/")
    return f"{backend_url}/auth/verify-email?token={token}"


def _jwt_secret() -> str:
    secret = os.getenv("JWT_SECRET_KEY")
    if not secret:
        if os.getenv("APP_ENV", "development") == "production":
            raise RuntimeError("JWT_SECRET_KEY must be configured in production.")
        return "development-only-change-this-jwt-secret"
    return secret


def _create_access_token(user: User) -> str:
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=int(os.getenv("ACCESS_TOKEN_MINUTES", "60"))
    )
    return jwt.encode(
        {"sub": str(user.id), "exp": expires_at},
        _jwt_secret(),
        algorithm=JWT_ALGORITHM,
    )


def _get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> UserResponse:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = jwt.decode(
            credentials.credentials,
            _jwt_secret(),
            algorithms=[JWT_ALGORITHM],
        )
        user_id = payload.get("sub")
        if not isinstance(user_id, str):
            raise JWTError("Token subject is missing.")
        user_id_value = int(user_id)
    except (JWTError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from error

    with Session(engine) as session:
        revoked_token = session.get(
            RevokedToken,
            _token_hash(credentials.credentials),
        )
        if revoked_token is not None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        user = session.get(User, user_id_value)
        if user is None or not user.is_verified:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return UserResponse.model_validate(user)


def _send_verification_email(email: str, url: str) -> bool:
    smtp_host = os.getenv("SMTP_HOST")
    if not smtp_host:
        return False

    required_settings = ("SMTP_USERNAME", "SMTP_PASSWORD", "SMTP_FROM")
    missing_settings = [name for name in required_settings if not os.getenv(name)]
    if missing_settings:
        raise RuntimeError(
            "Missing SMTP settings: " + ", ".join(missing_settings)
        )

    message = EmailMessage()
    message["Subject"] = "Verify your AI Coding Practice account"
    message["From"] = os.environ["SMTP_FROM"]
    message["To"] = email
    message.set_content(
        "Welcome to AI Coding Practice. Verify your email address using this "
        f"link:\n\n{url}\n\nThis link expires soon."
    )

    with smtplib.SMTP(
        smtp_host, int(os.getenv("SMTP_PORT", "587")), timeout=15
    ) as smtp:
        smtp.starttls()
        smtp.login(os.environ["SMTP_USERNAME"], os.environ["SMTP_PASSWORD"])
        smtp.send_message(message)
    return True


def _deliver_verification(email: str, url: str) -> str | None:
    try:
        sent = _send_verification_email(email, url)
    except (OSError, RuntimeError, smtplib.SMTPException) as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to send the verification email.",
        ) from error

    if sent:
        return None
    if os.getenv("APP_ENV", "development") == "production":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Email delivery is not configured.",
        )
    print(f"Development verification URL for {email}: {url}")
    return url


@app.post(
    "/auth/register",
    response_model=RegisterResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_user(user_data: UserCreate):
    email = user_data.email.strip().lower()
    username = user_data.username.strip()
    if not username:
        raise HTTPException(status_code=422, detail="Username is required.")

    with Session(engine) as session:
        user = session.query(User).filter(User.email == email).first()
        if user and user.is_verified:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists.",
            )
        if user is None:
            user = User(email=email)
            session.add(user)

        user.username = username
        user.password = bcrypt.hashpw(
            user_data.password.encode("utf-8"), bcrypt.gensalt()
        ).decode("utf-8")
        user.confirm_password = None
        user.is_verified = False
        token = _create_verification_token(user)
        session.commit()

    url = _verification_url(token)
    return RegisterResponse(
        message="Check your email to verify your account.",
        verification_url=_deliver_verification(email, url),
    )


@app.get("/auth/verify-email", response_model=VerificationResponse)
def verify_email(token: str):
    if not token:
        raise HTTPException(status_code=400, detail="Verification token is required.")

    with Session(engine) as session:
        user = (
            session.query(User)
            .filter(User.verification_token_hash == _token_hash(token))
            .first()
        )
        if user is None:
            raise HTTPException(
                status_code=400,
                detail="Invalid or already used verification token.",
            )
        if (
            user.verification_expires_at is None
            or user.verification_expires_at < _now()
        ):
            raise HTTPException(
                status_code=400, detail="Verification token has expired."
            )

        user.is_verified = True
        user.verification_token_hash = None
        user.verification_expires_at = None
        session.commit()

    return VerificationResponse(message="Email verified successfully.")


@app.post("/auth/resend-verification", response_model=VerificationResponse)
def resend_verification(request: VerificationRequest):
    email = request.email.strip().lower()
    with Session(engine) as session:
        user = session.query(User).filter(User.email == email).first()
        if user is None or user.is_verified:
            return VerificationResponse(
                message="If an unverified account exists, a verification email was sent."
            )
        token = _create_verification_token(user)
        session.commit()

    _deliver_verification(email, _verification_url(token))
    return VerificationResponse(
        message="If an unverified account exists, a verification email was sent."
    )


@app.post("/auth/login", response_model=LoginResponse)
def login_user(credentials: UserLogin):
    email = credentials.email.strip().lower()
    with Session(engine) as session:
        user = session.query(User).filter(User.email == email).first()
        if user is None or user.password is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        if not bcrypt.checkpw(
            credentials.password.encode("utf-8"),
            user.password.encode("utf-8"),
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        if not user.is_verified:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Verify your email before logging in.",
            )

        access_token = _create_access_token(user)
        user_response = UserResponse.model_validate(user)

    return LoginResponse(
        access_token=access_token,
        token_type="bearer",
        user=user_response,
    )


@app.post(
    "/auth/logout",
    response_model=LogoutResponse,
    dependencies=[Depends(_get_current_user)],
)
def logout_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
):
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = jwt.decode(
        credentials.credentials,
        _jwt_secret(),
        algorithms=[JWT_ALGORITHM],
    )
    expires_at = datetime.fromtimestamp(
        payload["exp"],
        timezone.utc,
    ).replace(tzinfo=None)

    with Session(engine) as session:
        session.add(
            RevokedToken(
                token_hash=_token_hash(credentials.credentials),
                expires_at=expires_at,
            )
        )
        session.query(RevokedToken).filter(
            RevokedToken.expires_at <= _now()
        ).delete(synchronize_session=False)
        session.commit()

    return LogoutResponse(message="Logged out successfully.")


@app.get("/auth/me", response_model=UserResponse)
def get_current_user(current_user: UserResponse = Depends(_get_current_user)):
    return current_user


@app.get("/")
def home():
    return {
        "message": "AI Coding Practice API is running!"
    }


@app.get("/health")
def health_check():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return {
        "status": "healthy",
        "database": "connected",
    }
