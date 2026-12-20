from fastapi import APIRouter

from app.auth import service
from app.auth.dependencies import CurrentUser
from app.auth.models import User
from app.auth.schemas import LoginRequest, TokenResponse, UserResponse
from app.core.database import Database

router = APIRouter()


@router.post("/auth/token", response_model=TokenResponse)
def login(payload: LoginRequest, db: Database) -> TokenResponse:
    access_token = service.sign_in(payload.email, payload.password, db)
    return TokenResponse(access_token=access_token)


@router.get("/users/me", response_model=UserResponse)
def me(user: CurrentUser) -> User:
    return user
