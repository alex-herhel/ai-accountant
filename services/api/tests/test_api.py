from datetime import date
from decimal import Decimal
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app
from app.models import Invoice, User
from app.security import hash_password

engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestingSession = sessionmaker(bind=engine, expire_on_commit=False)


@pytest.fixture
def client(monkeypatch):
    import app.security as security

    monkeypatch.setattr(security.settings, "jwt_secret", "test-secret-with-enough-entropy")
    Base.metadata.create_all(engine)
    with TestingSession.begin() as db:
        owner = User(email="owner@example.com", password_hash=hash_password("correct horse battery staple"))
        other = User(email="other@example.com", password_hash=hash_password("another correct horse battery"))
        db.add_all([owner, other])
        db.flush()
        db.add_all([
            Invoice(owner_id=owner.id, supplier="Synthetic Supplies", invoice_number="S-001", issue_date=date(2026, 1, 1), currency="USD", subtotal=Decimal("10.00"), tax=Decimal("2.00"), total=Decimal("12.00")),
            Invoice(owner_id=other.id, supplier="Other Supplies", invoice_number="O-001", issue_date=date(2026, 1, 2), currency="USD", subtotal=Decimal("5.00"), tax=Decimal("1.00"), total=Decimal("6.00")),
        ])

    def override_db():
        with TestingSession() as db:
            yield db

    app.dependency_overrides[get_db] = override_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(engine)


def test_health_is_public(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_login_and_current_user(client):
    response = client.post("/auth/token", json={"email": "owner@example.com", "password": "correct horse battery staple"})
    assert response.status_code == 200
    token = response.json()["access_token"]
    assert client.get("/users/me", headers={"Authorization": f"Bearer {token}"}).json()["email"] == "owner@example.com"


def test_invalid_login_and_missing_auth(client):
    assert client.post("/auth/token", json={"email": "owner@example.com", "password": "wrong"}).status_code == 401
    assert client.get("/invoices").status_code == 401


def test_invoice_list_is_scoped_to_authenticated_user(client):
    response = client.post("/auth/token", json={"email": "owner@example.com", "password": "correct horse battery staple"})
    invoices = client.get("/invoices", headers={"Authorization": f"Bearer {response.json()['access_token']}"}).json()
    assert [invoice["invoice_number"] for invoice in invoices] == ["S-001"]


def test_invoice_total_is_validated(client):
    response = client.post("/auth/token", json={"email": "owner@example.com", "password": "correct horse battery staple"})
    result = client.post("/invoices", headers={"Authorization": f"Bearer {response.json()['access_token']}"}, json={"supplier": "Synthetic", "invoice_number": "S-002", "issue_date": "2026-01-03", "currency": "usd", "subtotal": "10.00", "tax": "2.00", "total": "11.00"})
    assert result.status_code == 422
