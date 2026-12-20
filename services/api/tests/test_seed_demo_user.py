import pytest
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import seed_demo_user
from app.database import Base
from app.models import Invoice, User
from app.seed_demo_user_constants import DEMO_EMAIL_ENV, DEMO_INVOICES, DEMO_PASSWORD_ENV


@pytest.fixture
def session_factory(monkeypatch):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    Base.metadata.create_all(engine)

    monkeypatch.setattr(seed_demo_user, "SessionLocal", factory)
    monkeypatch.setenv(DEMO_EMAIL_ENV, "demo@example.com")
    monkeypatch.setenv(DEMO_PASSWORD_ENV, "synthetic-demo-password")
    yield factory
    engine.dispose()


def test_seed_is_repeatable(session_factory):
    seed_demo_user.main()
    seed_demo_user.main()

    with session_factory() as db:
        assert db.scalar(select(func.count()).select_from(User)) == 1
        assert db.scalar(select(func.count()).select_from(Invoice)) == len(DEMO_INVOICES)


def test_seed_keeps_existing_invoices(session_factory):
    with session_factory.begin() as db:
        user = User(email="demo@example.com", password_hash="unused")
        user.invoices.append(Invoice(**DEMO_INVOICES[0].model_dump()))
        db.add(user)

    seed_demo_user.main()

    with session_factory() as db:
        assert db.scalar(select(func.count()).select_from(Invoice)) == 1
