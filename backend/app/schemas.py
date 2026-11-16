from pydantic import BaseModel, ConfigDict, model_validator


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
    verification_url: str | None = None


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
