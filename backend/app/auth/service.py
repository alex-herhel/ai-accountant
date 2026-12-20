from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.constants import INVALID_CREDENTIALS_MESSAGE
from app.auth.models import User
from app.auth.security import create_access_token, verify_password


def sign_in(email: str, password: str, db: Session) -> str:
    """Returns an access token."""
    normalized_email = email.lower()
    query = select(User).where(User.email == normalized_email)
    user = db.scalar(query)

    # The same answer for an unknown email and a wrong password, so emails cannot be probed.
    if user is None or not verify_password(password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, INVALID_CREDENTIALS_MESSAGE)

    return create_access_token(user.id)
