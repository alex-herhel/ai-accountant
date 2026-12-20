from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.auth.constants import INVALID_TOKEN_MESSAGE, NOT_AUTHENTICATED_MESSAGE
from app.auth.models import User
from app.auth.security import decode_access_token
from app.core.database import Database

bearer = HTTPBearer(auto_error=False)
BearerCredentials = Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]


def get_current_user(credentials: BearerCredentials, db: Database) -> User:
    if credentials is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, NOT_AUTHENTICATED_MESSAGE)

    try:
        user_id = decode_access_token(credentials.credentials)
    except (jwt.InvalidTokenError, ValueError, RuntimeError) as error:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, INVALID_TOKEN_MESSAGE) from error

    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, INVALID_TOKEN_MESSAGE)

    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
