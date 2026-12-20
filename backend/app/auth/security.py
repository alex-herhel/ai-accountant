from datetime import datetime, timedelta, timezone
from uuid import UUID

import jwt
from pwdlib import PasswordHash

from app.auth.constants import JWT_ALGORITHM, MISSING_JWT_SECRET_MESSAGE
from app.core.config import settings

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(password: str, hashed: str) -> bool:
    return password_hash.verify(password, hashed)


def create_access_token(user_id: UUID) -> str:
    if not settings.jwt_secret:
        raise RuntimeError(MISSING_JWT_SECRET_MESSAGE)

    issued_at = datetime.now(timezone.utc)
    lifetime = timedelta(minutes=settings.access_token_minutes)
    payload = {"sub": str(user_id), "iat": issued_at, "exp": issued_at + lifetime}
    return jwt.encode(payload, settings.jwt_secret, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> UUID:
    if not settings.jwt_secret:
        raise RuntimeError(MISSING_JWT_SECRET_MESSAGE)

    payload = jwt.decode(token, settings.jwt_secret, algorithms=[JWT_ALGORITHM])
    return UUID(payload["sub"])
