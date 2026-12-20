from uuid import UUID

import jwt
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.main_constants import (
    API_TITLE,
    API_VERSION,
    INVALID_CREDENTIALS_MESSAGE,
    INVALID_TOKEN_MESSAGE,
    NOT_AUTHENTICATED_MESSAGE,
)
from app.models import Invoice, User
from app.schemas import InvoiceCreate, InvoiceResponse, LoginRequest, TokenResponse, UserResponse
from app.security import create_access_token, decode_access_token, verify_password

app = FastAPI(title=API_TITLE, version=API_VERSION)
bearer = HTTPBearer(auto_error=False)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/auth/token", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=INVALID_CREDENTIALS_MESSAGE)
    return TokenResponse(access_token=create_access_token(user.id))


def current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise HTTPException(status_code=401, detail=NOT_AUTHENTICATED_MESSAGE)
    try:
        user_id = decode_access_token(credentials.credentials)
    except (jwt.InvalidTokenError, ValueError, RuntimeError) as exc:
        raise HTTPException(status_code=401, detail=INVALID_TOKEN_MESSAGE) from exc
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=401, detail=INVALID_TOKEN_MESSAGE)
    return user


@app.get("/users/me", response_model=UserResponse)
def me(user: User = Depends(current_user)) -> User:
    return user


@app.get("/invoices", response_model=list[InvoiceResponse])
def list_invoices(
    user: User = Depends(current_user), db: Session = Depends(get_db)
) -> list[Invoice]:
    return list(db.scalars(select(Invoice).where(Invoice.owner_id == user.id).order_by(Invoice.issue_date.desc())))


@app.post("/invoices", response_model=InvoiceResponse, status_code=201)
def create_invoice(
    payload: InvoiceCreate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> Invoice:
    invoice = Invoice(owner_id=user.id, **payload.model_dump())
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice
