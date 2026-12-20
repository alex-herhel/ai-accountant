from datetime import datetime, timedelta, timezone
from uuid import UUID

import jwt
from pwdlib import PasswordHash

from app.config import settings

password_hash = PasswordHash.recommended()
ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(password: str, hashed: str) -> bool:
    return password_hash.verify(password, hashed)


def create_access_token(user_id: UUID) -> str:
    if not settings.jwt_secret:
        raise RuntimeError("AI_ACCOUNTANT_JWT_SECRET must be set")
    now = datetime.now(timezone.utc)
    payload = {"sub": str(user_id), "iat": now, "exp": now + timedelta(minutes=settings.access_token_minutes)}
    return jwt.encode(payload, settings.jwt_secret, algorithm=ALGORITHM)


def decode_access_token(token: str) -> UUID:
    if not settings.jwt_secret:
        raise RuntimeError("AI_ACCOUNTANT_JWT_SECRET must be set")
    payload = jwt.decode(token, settings.jwt_secret, algorithms=[ALGORITHM])
    return UUID(payload["sub"])
