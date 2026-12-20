import os

from sqlalchemy import select

from app.database import SessionLocal
from app.models import User
from app.security import hash_password
from app.seed_demo_user_constants import DEMO_EMAIL_ENV, DEMO_PASSWORD_ENV, DEMO_PASSWORD_MIN_LENGTH


def main() -> None:
    email = os.environ.get(DEMO_EMAIL_ENV, "").strip().lower()
    password = os.environ.get(DEMO_PASSWORD_ENV, "")
    if not email or not password:
        raise SystemExit(f"Set {DEMO_EMAIL_ENV} and {DEMO_PASSWORD_ENV}")
    if len(password) < DEMO_PASSWORD_MIN_LENGTH:
        raise SystemExit(f"Demo password must be at least {DEMO_PASSWORD_MIN_LENGTH} characters")
    with SessionLocal.begin() as db:
        if db.scalar(select(User.id).where(User.email == email)) is None:
            db.add(User(email=email, password_hash=hash_password(password)))


if __name__ == "__main__":
    main()
