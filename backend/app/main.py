
import hashlib
import json
import logging
import os
import re
import secrets
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from html import escape
from pathlib import Path

import bcrypt
import httpx
import resend
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from resend.exceptions import ResendError
from sqlalchemy import func, text
from sqlalchemy.orm import Session

from app.database import Exercise, RevokedToken, User, create_database_tables, engine
from app.schemas import (
    ExerciseCompletionRequest,
    ExerciseCompletionResponse,
    ExerciseGenerationRequest,
    ExerciseProgressResponse,
    GeneratedExercise,
    LoginResponse,
    LogoutResponse,
    RegisterResponse,
    UserCreate,
    UserLogin,
    UserResponse,
    VerificationRequest,
    VerificationResponse,
)

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

logger = logging.getLogger(__name__)
JWT_ALGORITHM = "HS256"
EXERCISES_PER_TOPIC = 15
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
    api_key = os.getenv("RESEND_API_KEY")
    from_email = os.getenv("RESEND_FROM_EMAIL")
    if not api_key or not from_email:
        return False

    resend.api_key = api_key
    safe_url = escape(url, quote=True)
    params: resend.Emails.SendParams = {
        "from": from_email,
        "to": [email],
        "subject": "Verify your AI Coding Practice account",
        "html": (
            "<p>Welcome to AI Coding Practice.</p>"
            "<p>Verify your email address using this link:</p>"
            f'<p><a href="{safe_url}">Verify your email</a></p>'
            "<p>This link expires soon.</p>"
        ),
        "text": (
            "Welcome to AI Coding Practice. Verify your email address using "
            f"this link:\n\n{url}\n\nThis link expires soon."
        ),
    }
    resend.Emails.send(params)
    return True


def _deliver_verification(email: str, url: str) -> str | None:
    try:
        sent = _send_verification_email(email, url)
    except (OSError, ResendError) as error:
        logger.exception("Unable to send verification email through Resend.")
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


@app.delete("/auth/me", status_code=status.HTTP_204_NO_CONTENT)
def delete_current_user(
    current_user: UserResponse = Depends(_get_current_user),
) -> None:
    with Session(engine) as session:
        user = session.get(User, current_user.id)
        if user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        session.delete(user)
        session.commit()


@app.post(
    "/exercises/generate",
    response_model=GeneratedExercise,
)
def generate_exercise(
    request: ExerciseGenerationRequest,
    current_user: UserResponse = Depends(_get_current_user),
) -> GeneratedExercise:
    with Session(engine) as session:
        completed_count = (
            session.query(func.count(Exercise.id))
            .filter(
                Exercise.user_id == current_user.id,
                Exercise.topic == request.title,
                Exercise.is_completed.is_(True),
            )
            .scalar()
        )
    if completed_count >= EXERCISES_PER_TOPIC:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This topic is complete. You have solved all 15 exercises.",
        )

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Exercise generation is not configured. Set GEMINI_API_KEY in backend/.env.",
        )

    concepts = ", ".join(request.concepts)
    prompt = (
        f"Create exactly one original Python coding exercise for the "
        f"dashboard curriculum level '{request.title}'. The topic focus is "
        f"'{request.topic}' and the concepts to practice are: {concepts}. "
        f"Difficulty: {request.difficulty}. Keep the exercise within this "
        "level: use only these concepts and basic Python constructs needed to "
        "solve the task; do not introduce concepts from other levels. Make it "
        "a concrete, self-contained console-program task. The starter_code "
        "and solution must be runnable Python scripts that read input with "
        "input() and write results with print(); do not generate function-only "
        "solutions. Return a JSON object with exactly these fields: title, "
        "description, instructions, starter_code, examples, solution, "
        "explanation. examples must be a non-empty array of objects where "
        "input is the exact stdin text and output is the exact expected stdout "
        "text for the script. Make the solution pass every example. Do not "
        "include markdown fences in code."
    )

    try:
        model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
        response = httpx.post(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            headers={"x-goog-api-key": api_key},
            json={
                "systemInstruction": {
                    "parts": [
                        {
                            "text": (
                                "You create clear, beginner-friendly Python "
                                "coding exercises scoped to the selected "
                                "curriculum level. Create runnable console "
                                "programs and output only valid JSON."
                            )
                        }
                    ]
                },
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"responseMimeType": "application/json"},
            },
            timeout=30.0,
        )
        response.raise_for_status()
    except httpx.HTTPStatusError as error:
        provider_status = error.response.status_code
        try:
            provider_payload = error.response.json()
        except ValueError:
            provider_payload = {}
        provider_error = (
            provider_payload.get("error", {})
            if isinstance(provider_payload, dict)
            else {}
        )
        provider_code = (
            provider_error.get("status", provider_error.get("code"))
            if isinstance(provider_error, dict)
            else None
        )
        if isinstance(provider_code, int):
            provider_code = str(provider_code)
        if not isinstance(provider_code, str):
            provider_code = "unknown"
        elif not re.fullmatch(r"[A-Za-z0-9_.-]{1,80}", provider_code):
            provider_code = "unknown"
        logger.warning(
            "Gemini exercise generation failed: HTTP %s, error code %s",
            provider_status,
            provider_code[:80],
        )
        if provider_status == 401:
            detail = "Gemini rejected the API key (HTTP 401). Check GEMINI_API_KEY in backend/.env."
        elif provider_status == 403:
            detail = "Gemini denied this request (HTTP 403). Check that the key is enabled for the Gemini API and the project has access."
        elif provider_status == 404:
            detail = "Gemini could not find the requested model (HTTP 404). Check GEMINI_MODEL."
        elif provider_status == 429:
            detail = "Gemini rate limit or usage quota reached (HTTP 429). Check your Google AI Studio usage and billing."
        else:
            detail = (
                f"Gemini returned HTTP {provider_status} "
                f"({provider_code}). Check the backend log for this error code."
            )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=detail,
        ) from error
    except httpx.RequestError as error:
        logger.warning(
            "Could not connect to Gemini during exercise generation: %s",
            type(error).__name__,
        )
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not connect to Gemini. Check the backend's internet connection and try again.",
        ) from error

    try:
        response_payload = response.json()
        candidates = (
            response_payload.get("candidates", [])
            if isinstance(response_payload, dict)
            else []
        )
        parts = (
            candidates[0].get("content", {}).get("parts", [])
            if candidates and isinstance(candidates[0], dict)
            else []
        )
        content = "".join(
            part["text"]
            for part in parts
            if isinstance(part, dict) and isinstance(part.get("text"), str)
        )
        if not content:
            raise ValueError("The AI provider returned no exercise content.")
        generated_exercise = GeneratedExercise.model_validate(
            json.loads(content)
        )
    except (IndexError, KeyError, TypeError, ValueError) as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="The AI provider returned an invalid exercise. Please try again.",
        ) from error

    with Session(engine) as session:
        exercise = Exercise(
            user_id=current_user.id,
            title=generated_exercise.title,
            topic=request.title,
            difficulty=request.difficulty,
            question=json.dumps(
                {
                    "description": generated_exercise.description,
                    "instructions": generated_exercise.instructions,
                    "starter_code": generated_exercise.starter_code,
                    "examples": [
                        example.model_dump()
                        for example in generated_exercise.examples
                    ],
                }
            ),
            correct_answer=generated_exercise.solution,
            explanation=generated_exercise.explanation,
        )
        session.add(exercise)
        session.commit()
        session.refresh(exercise)
        exercise_id = exercise.id

    return generated_exercise.model_copy(update={"exercise_id": exercise_id})


@app.post(
    "/exercises/{exercise_id}/complete",
    response_model=ExerciseCompletionResponse,
)
def complete_exercise(
    exercise_id: int,
    submission: ExerciseCompletionRequest,
    current_user: UserResponse = Depends(_get_current_user),
) -> ExerciseCompletionResponse:
    with Session(engine) as session:
        exercise = session.get(Exercise, exercise_id)
        if exercise is None or exercise.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Exercise not found.",
            )

        if not exercise.is_completed:
            completed_count = (
                session.query(func.count(Exercise.id))
                .filter(
                    Exercise.user_id == current_user.id,
                    Exercise.topic == exercise.topic,
                    Exercise.is_completed.is_(True),
                )
                .scalar()
            )
            if completed_count >= EXERCISES_PER_TOPIC:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="This topic is complete. You have solved all 15 exercises.",
                )

        exercise.user_answer = submission.user_answer
        if not exercise.is_completed:
            exercise.attempt_count += 1
            exercise.status = "completed"
            exercise.is_completed = True
            exercise.completed_at = _now()
        session.commit()
        session.refresh(exercise)

        return ExerciseCompletionResponse(
            exercise_id=exercise.id,
            status="completed",
            is_completed=exercise.is_completed,
            completed_at=exercise.completed_at or _now(),
        )


@app.get("/exercises/progress", response_model=ExerciseProgressResponse)
def get_exercise_progress(
    current_user: UserResponse = Depends(_get_current_user),
) -> ExerciseProgressResponse:
    now = _now()
    week_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_start -= timedelta(days=week_start.weekday())
    week_end = week_start + timedelta(days=7)

    with Session(engine) as session:
        topic_counts = (
            session.query(Exercise.topic, func.count(Exercise.id))
            .filter(
                Exercise.user_id == current_user.id,
                Exercise.is_completed.is_(True),
            )
            .group_by(Exercise.topic)
            .all()
        )
        weekday_counts = (
            session.query(
                func.strftime("%w", Exercise.completed_at),
                func.count(Exercise.id),
            )
            .filter(
                Exercise.user_id == current_user.id,
                Exercise.is_completed.is_(True),
                Exercise.completed_at >= week_start,
                Exercise.completed_at < week_end,
            )
            .group_by(func.strftime("%w", Exercise.completed_at))
            .all()
        )

    topics = {topic: count for topic, count in topic_counts}
    weekly_counts = [0] * 7
    for weekday, count in weekday_counts:
        weekly_counts[(int(weekday) + 6) % 7] = count

    return ExerciseProgressResponse(
        total_completed=sum(topics.values()),
        topics=topics,
        weekly=[
            {"day": day, "count": count}
            for day, count in zip(
                ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"),
                weekly_counts,
            )
        ],
    )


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
