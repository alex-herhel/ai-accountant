import os

from sqlalchemy import select

from app.database import SessionLocal
from app.models import Invoice, User
from app.security import hash_password
from app.seed_demo_user_constants import (
    DEMO_EMAIL_ENV,
    DEMO_INVOICES,
    DEMO_PASSWORD_ENV,
    DEMO_PASSWORD_MIN_LENGTH,
)


def main() -> None:
    email = os.environ.get(DEMO_EMAIL_ENV, "").strip().lower()
    password = os.environ.get(DEMO_PASSWORD_ENV, "")
    if not email or not password:
        raise SystemExit(f"Set {DEMO_EMAIL_ENV} and {DEMO_PASSWORD_ENV}")
    if len(password) < DEMO_PASSWORD_MIN_LENGTH:
        raise SystemExit(f"Demo password must be at least {DEMO_PASSWORD_MIN_LENGTH} characters")
    with SessionLocal.begin() as db:
        user = db.scalar(select(User).where(User.email == email))
        if user is None:
            user = User(email=email, password_hash=hash_password(password))
            db.add(user)
            db.flush()

        has_invoices = db.scalar(select(Invoice.id).where(Invoice.owner_id == user.id).limit(1)) is not None
        if not has_invoices:
            db.add_all(Invoice(owner_id=user.id, **invoice.model_dump()) for invoice in DEMO_INVOICES)


if __name__ == "__main__":
    main()
