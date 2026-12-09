from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    confirm_password: str

    @model_validator(mode="after")
    def passwords_match(self) -> "UserCreate":
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match")
        return self


class VerificationRequest(BaseModel):
    email: str


class RegisterResponse(BaseModel):
    message: str
    verification_code: str | None = None


class VerificationResponse(BaseModel):
    message: str


class UserLogin(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str | None
    email: str | None
    is_verified: bool


class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class LogoutResponse(BaseModel):
    message: str


ExerciseDifficulty = Literal["easy", "medium", "hard"]
ExerciseStatus = Literal["not_started", "in_progress", "completed"]


class ExerciseCreate(BaseModel):
    title: str
    topic: str
    difficulty: ExerciseDifficulty = "easy"
    question: str
    options: list[str] | None = None
    correct_answer: str | None = None
    explanation: str | None = None


class ExerciseGenerationRequest(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    topic: str = Field(min_length=1, max_length=300)
    difficulty: ExerciseDifficulty
    concepts: list[str] = Field(min_length=1, max_length=8)


class ExerciseExample(BaseModel):
    input: str
    output: str


class GeneratedExercise(BaseModel):
    exercise_id: int | None = None
    title: str = Field(min_length=1, max_length=120)
    description: str = Field(min_length=1)
    instructions: str = Field(min_length=1)
    starter_code: str = Field(min_length=1)
    examples: list[ExerciseExample] = Field(min_length=1, max_length=3)
    solution: str = Field(min_length=1)
    explanation: str = Field(min_length=1)


class ExerciseCompletionRequest(BaseModel):
    user_answer: str = Field(min_length=1, max_length=50_000)


class ExerciseCompletionResponse(BaseModel):
    exercise_id: int
    status: Literal["completed"]
    is_completed: bool
    completed_at: datetime


class ExerciseActivityDay(BaseModel):
    day: str
    count: int


class RecentExerciseSubmission(BaseModel):
    exercise_id: int
    title: str
    topic: str
    completed_at: datetime


class ExerciseProgressResponse(BaseModel):
    total_completed: int
    topics: dict[str, int]
    weekly: list[ExerciseActivityDay]
    completed_today: int
    daily_goal: int
    current_streak: int
    recent_submissions: list[RecentExerciseSubmission]
    daily_goal_reminder_due: bool


class DailyGoalUpdate(BaseModel):
    daily_goal: int = Field(ge=1, le=50)


class DailyGoalResponse(BaseModel):
    daily_goal: int


class ExerciseUpdate(BaseModel):
    title: str | None = None
    topic: str | None = None
    difficulty: ExerciseDifficulty | None = None
    question: str | None = None
    options: list[str] | None = None
    correct_answer: str | None = None
    explanation: str | None = None
    user_answer: str | None = None
    status: ExerciseStatus | None = None
    is_completed: bool | None = None


class ExerciseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    title: str
    topic: str
    difficulty: str
    question: str
    options: list[str] | None
    correct_answer: str | None
    explanation: str | None
    user_answer: str | None
    status: str
    attempt_count: int
    is_completed: bool
    completed_at: datetime | None
    created_at: datetime
    updated_at: datetime


class VerifyCodeRequest(BaseModel):
    email: str
    code: str


class ResendResponse(BaseModel):
    message: str
    verification_code: str | None = None
