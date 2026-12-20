import os
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.models import User
from app.auth.security import hash_password
from app.core.database import SessionLocal
from app.demo.constants import (
    DEMO_EMAIL_ENV,
    DEMO_INVOICES,
    DEMO_PASSWORD_ENV,
    DEMO_PASSWORD_MIN_LENGTH,
    MISSING_SETTINGS_MESSAGE,
    SHORT_PASSWORD_MESSAGE,
)
from app.invoices.models import Invoice


def find_or_create_user(email: str, password: str, db: Session) -> User:
    query = select(User).where(User.email == email)
    existing_user = db.scalar(query)
    if existing_user is not None:
        return existing_user

    password_hash = hash_password(password)
    user = User(email=email, password_hash=password_hash)
    db.add(user)
    db.flush()
    return user


def add_demo_invoices(owner_id: UUID, db: Session) -> None:
    query = select(Invoice.id).where(Invoice.owner_id == owner_id).limit(1)
    existing_invoice_id = db.scalar(query)
    if existing_invoice_id is not None:
        return

    for demo_invoice in DEMO_INVOICES:
        fields = demo_invoice.model_dump()
        invoice = Invoice(owner_id=owner_id, **fields)
        db.add(invoice)


def main() -> None:
    email = os.environ.get(DEMO_EMAIL_ENV, "").strip().lower()
    password = os.environ.get(DEMO_PASSWORD_ENV, "")
    if not email or not password:
        raise SystemExit(MISSING_SETTINGS_MESSAGE)
    if len(password) < DEMO_PASSWORD_MIN_LENGTH:
        raise SystemExit(SHORT_PASSWORD_MESSAGE)

    with SessionLocal.begin() as db:
        user = find_or_create_user(email, password, db)
        add_demo_invoices(user.id, db)


if __name__ == "__main__":
    main()
