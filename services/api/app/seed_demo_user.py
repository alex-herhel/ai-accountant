import os

from sqlalchemy import select

from app.database import SessionLocal
from app.models import User
from app.security import hash_password


def main() -> None:
    email = os.environ.get("AI_ACCOUNTANT_DEMO_EMAIL", "").strip().lower()
    password = os.environ.get("AI_ACCOUNTANT_DEMO_PASSWORD", "")
    if not email or not password:
        raise SystemExit("Set AI_ACCOUNTANT_DEMO_EMAIL and AI_ACCOUNTANT_DEMO_PASSWORD")
    if len(password) < 12:
        raise SystemExit("Demo password must be at least 12 characters")
    with SessionLocal.begin() as db:
        if db.scalar(select(User.id).where(User.email == email)) is None:
            db.add(User(email=email, password_hash=hash_password(password)))


if __name__ == "__main__":
    main()
