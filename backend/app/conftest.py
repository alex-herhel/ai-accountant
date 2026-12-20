"""Setup shared by all tests: an in-memory database, two users, and a signed-in client."""

import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth.models import User
from app.auth.security import create_access_token, hash_password
from app.core.config import settings
from app.core.database import Base, get_db
from app.main import app

OWNER_PASSWORD = "correct horse battery staple"


@pytest.fixture(autouse=True)
def test_settings(monkeypatch, tmp_path):
    """Keeps tests away from real documents, secrets, and paid requests."""
    monkeypatch.setattr(settings, "jwt_secret", "synthetic-test-secret-with-enough-length")
    monkeypatch.setattr(settings, "documents_dir", tmp_path / "documents")
    monkeypatch.setattr(settings, "anthropic_api_key", SecretStr(""))


@pytest.fixture
def session_factory():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    yield sessionmaker(bind=engine, expire_on_commit=False)
    engine.dispose()


def add_user(email, password_hash, session_factory):
    user = User(email=email, password_hash=password_hash)
    with session_factory.begin() as db:
        db.add(user)
    return user


def get_headers(user):
    token = create_access_token(user.id)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def owner(session_factory):
    password_hash = hash_password(OWNER_PASSWORD)
    return add_user("owner@example.com", password_hash, session_factory)


@pytest.fixture
def other_user(session_factory):
    return add_user("other@example.com", "unused", session_factory)


@pytest.fixture
def anonymous_client(session_factory):
    def get_test_db():
        with session_factory() as db:
            yield db

    app.dependency_overrides[get_db] = get_test_db
    with TestClient(app, raise_server_exceptions=False) as client:
        yield client
    app.dependency_overrides.clear()


@pytest.fixture
def client(anonymous_client, owner):
    """Signed in as the owner."""
    headers = get_headers(owner)
    anonymous_client.headers.update(headers)
    return anonymous_client


@pytest.fixture
def other_headers(other_user):
    return get_headers(other_user)
