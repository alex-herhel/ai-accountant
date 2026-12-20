from datetime import date, datetime, timezone
from decimal import Decimal
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.checks import check_draft
from app.config import settings
from app.database import Base, get_db
from app.main import app
from app.models import Document, Extraction, Invoice, User
from app.schemas import InvoiceDraft
from app.security import create_access_token

TODAY = date(2026, 12, 20)
FIELDS = {
    "supplier": "Harbor Logistics Ltd.",
    "invoice_number": "HL-2041",
    "issue_date": date(2026, 11, 5),
    "currency": "EUR",
    "subtotal": Decimal("100.00"),
    "tax": Decimal("19.00"),
    "total": Decimal("119.00"),
}


def draft(**changes):
    return InvoiceDraft(**(FIELDS | changes))


def invoice(**changes):
    return Invoice(id=uuid4(), **(FIELDS | changes))


def codes(warnings):
    return [warning.code for warning in warnings]


def test_consistent_draft_has_no_warnings():
    other = invoice(invoice_number="HL-2042", issue_date=date(2026, 11, 6))
    assert check_draft(draft(), [other], TODAY) == []


def test_empty_draft_has_no_warnings():
    empty = InvoiceDraft(**dict.fromkeys(FIELDS))
    assert check_draft(empty, [invoice()], TODAY) == []


def test_total_mismatch_is_explained():
    warning = check_draft(draft(total=Decimal("119.01")), [], TODAY)[0]
    assert warning.code == "total_mismatch"
    assert warning.message == "Subtotal 100.00 plus tax 19.00 is 119.00, but the total is 119.01."


def test_decimal_amounts_are_added_exactly():
    amounts = {"subtotal": Decimal("0.10"), "tax": Decimal("0.20"), "total": Decimal("0.30")}
    assert check_draft(draft(**amounts), [], TODAY) == []


@pytest.mark.parametrize("name", ["subtotal", "tax", "total"])
def test_total_is_not_checked_when_an_amount_is_missing(name):
    assert check_draft(draft(**{name: None}), [], TODAY) == []


@pytest.mark.parametrize(
    ("issue_date", "expected"),
    [(TODAY, []), (date(2026, 12, 21), []), (date(2026, 12, 22), ["future_issue_date"])],
)
def test_future_issue_date(issue_date, expected):
    assert codes(check_draft(draft(issue_date=issue_date), [], TODAY)) == expected


def test_same_number_is_a_duplicate_despite_formatting():
    existing = invoice(
        supplier="HARBOR  Logistics Ltd", invoice_number="hl 2041", issue_date=date(2026, 1, 1), total=Decimal("5.00")
    )
    warnings = check_draft(draft(), [existing], TODAY)
    assert codes(warnings) == ["duplicate_number"]
    assert warnings[0].invoice_ids == [existing.id]


def test_same_date_and_amount_with_another_number_is_similar():
    existing = invoice(invoice_number="HL-9999")
    warnings = check_draft(draft(), [existing], TODAY)
    assert codes(warnings) == ["similar_invoice"]
    assert warnings[0].invoice_ids == [existing.id]


def test_one_invoice_is_reported_by_one_duplicate_rule():
    assert codes(check_draft(draft(), [invoice()], TODAY)) == ["duplicate_number"]


@pytest.mark.parametrize(
    "changes",
    [
        {"supplier": "Another Supplier"},
        {"invoice_number": "HL-1", "currency": "USD"},
        {"invoice_number": "HL-1", "total": Decimal("119.01")},
    ],
)
def test_different_invoices_are_not_duplicates(changes):
    assert check_draft(draft(), [invoice(**changes)], TODAY) == []


def test_missing_or_symbol_only_values_do_not_match():
    assert check_draft(draft(invoice_number="---", total=None), [invoice(invoice_number="###")], TODAY) == []
    assert check_draft(draft(supplier="***"), [invoice(supplier="!!!")], TODAY) == []


def test_api_reports_only_the_owners_duplicates_and_keeps_them_current(monkeypatch):
    monkeypatch.setattr(settings, "jwt_secret", "synthetic-test-secret-with-enough-length")
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    Base.metadata.create_all(engine)
    with factory.begin() as db:
        owner = User(email="owner@example.com", password_hash="unused")
        other = User(email="other@example.com", password_hash="unused", invoices=[Invoice(**FIELDS)])
        document = Document(filename="a.pdf", size_bytes=1, owner=owner)
        db.add_all([owner, other, document])
        db.flush()
        db.add(
            Extraction(
                document_id=document.id,
                **FIELDS,
                issues={},
                model="test",
                input_tokens=1,
                output_tokens=1,
                created_at=datetime.now(timezone.utc),
            )
        )
        monkeypatch.setattr("app.main.document_path", lambda _id: type("P", (), {"is_file": lambda self: True})())

    def override_db():
        with factory() as db:
            yield db

    app.dependency_overrides[get_db] = override_db
    url = f"/documents/{document.id}/extraction"
    try:
        with TestClient(app, headers={"Authorization": f"Bearer {create_access_token(owner.id)}"}) as client:
            assert client.get(url).json()["warnings"] == []

            payload = InvoiceDraft(**FIELDS).model_dump(mode="json")
            created = client.post("/invoices", json=payload).json()
            warnings = client.get(url).json()["warnings"]
            assert [(item["code"], item["invoice_ids"]) for item in warnings] == [
                ("duplicate_number", [created["id"]])
            ]
            assert client.post(url).json()["warnings"] == warnings
    finally:
        app.dependency_overrides.clear()
        engine.dispose()
