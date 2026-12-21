import pytest
from sqlalchemy import func, select

from app.auth.models import User
from app.demo import seed_demo_user
from app.demo.constants import DEMO_EMAIL_ENV, DEMO_INVOICES, DEMO_PASSWORD_ENV
from app.invoices.models import Invoice


@pytest.fixture(autouse=True)
def demo_settings(monkeypatch, session_factory):
    monkeypatch.setattr(seed_demo_user, "SessionLocal", session_factory)
    monkeypatch.setenv(DEMO_EMAIL_ENV, "owner@example.com")
    monkeypatch.setenv(DEMO_PASSWORD_ENV, "synthetic-demo-password")


def count(model, session_factory):
    query = select(func.count()).select_from(model)
    with session_factory() as db:
        return db.scalar(query)


def test_seed_is_repeatable(session_factory):
    seed_demo_user.main()
    seed_demo_user.main()

    assert count(User, session_factory) == 1
    assert count(Invoice, session_factory) == len(DEMO_INVOICES)


def test_demo_invoices_have_categories(session_factory):
    seed_demo_user.main()

    query = select(Invoice.category)
    with session_factory() as db:
        categories = db.scalars(query).all()
    assert None not in categories


def test_seed_keeps_existing_invoices(session_factory, owner):
    fields = DEMO_INVOICES[0].model_dump()
    invoice = Invoice(owner_id=owner.id, **fields)
    with session_factory.begin() as db:
        db.add(invoice)

    seed_demo_user.main()
    assert count(Invoice, session_factory) == 1


def test_short_password_is_rejected(monkeypatch):
    monkeypatch.setenv(DEMO_PASSWORD_ENV, "short")
    with pytest.raises(SystemExit):
        seed_demo_user.main()
