from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.auth.constants import LOGIN_PASSWORD_MAX_LENGTH, TOKEN_TYPE


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=LOGIN_PASSWORD_MAX_LENGTH)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = TOKEN_TYPE


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr
