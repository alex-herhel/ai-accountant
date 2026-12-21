from datetime import date
from decimal import Decimal
from uuid import UUID, uuid4

import pytest
from sqlalchemy import func, select

from app.extraction.models import Extraction
from app.invoices.models import Invoice

PDF = b"%PDF-1.7\nsynthetic invoice\n%%EOF\n"
DRAFT = {
    "supplier": "Synthetic Supplies",
    "invoice_number": "S-100",
    "issue_date": date(2026, 11, 5),
    "currency": "EUR",
    "subtotal": Decimal("1000.00"),
    "tax": Decimal("190.00"),
    "total": Decimal("1190.00"),
}
# The user corrected the supplier name that the model read.
REVIEWED = {
    "supplier": "Synthetic Supplies GmbH",
    "invoice_number": "S-100",
    "issue_date": "2026-11-05",
    "currency": "EUR",
    "subtotal": "1000.00",
    "tax": "190.00",
    "total": "1190.00",
    "category": "office_supplies",
}


def upload(client):
    headers = {"Content-Type": "application/pdf"}
    response = client.post("/documents", params={"filename": "a.pdf"}, content=PDF, headers=headers)
    return response.json()["id"]


def add_extraction(document_id, session_factory):
    extraction = Extraction(
        document_id=UUID(document_id),
        **DRAFT,
        issues={},
        model="claude-haiku-5-5",
        input_tokens=1,
        output_tokens=1,
    )
    with session_factory.begin() as db:
        db.add(extraction)


@pytest.fixture
def document_id(client, session_factory):
    """A document with an extracted draft, ready for review."""
    new_id = upload(client)
    add_extraction(new_id, session_factory)
    return new_id


def confirm(client, document_id, fields=REVIEWED, headers=None):
    return client.post(f"/documents/{document_id}/invoice", json=fields, headers=headers)


def count_invoices(session_factory):
    query = select(func.count()).select_from(Invoice)
    with session_factory() as db:
        return db.scalar(query)


def test_confirmed_invoice_is_created_from_the_reviewed_fields(client, document_id):
    response = confirm(client, document_id)
    assert response.status_code == 201

    invoice = response.json()
    assert invoice["document_id"] == document_id
    assert invoice["supplier"] == "Synthetic Supplies GmbH"

    listed = client.get("/invoices")
    assert listed.json() == [invoice]


def test_draft_shows_a_category_suggestion(client, document_id):
    response = client.get(f"/documents/{document_id}/extraction")
    suggestion = response.json()["category_suggestion"]
    assert suggestion == {"category": "other", "confidence": 0.0, "source": "none", "needs_review": True}


def test_suggestion_is_kept_next_to_the_chosen_category(client, document_id, session_factory):
    client.post("/invoices", json=REVIEWED | {"supplier": "Synthetic Supplies", "category": "software"})

    confirmed = confirm(client, document_id, REVIEWED | {"category": "office_supplies"}).json()
    with session_factory() as db:
        invoice = db.get(Invoice, UUID(confirmed["id"]))
    assert invoice.category == "office_supplies"
    assert (invoice.suggested_category, invoice.category_source) == ("software", "history")
    assert invoice.category_confidence == Decimal("0.95")


def test_model_values_stay_unchanged(client, document_id):
    confirm(client, document_id)

    extraction = client.get(f"/documents/{document_id}/extraction")
    assert extraction.json()["supplier"] == "Synthetic Supplies"


def test_document_gives_only_one_invoice(client, document_id, session_factory):
    confirm(client, document_id)

    again = confirm(client, document_id)
    assert again.status_code == 409
    assert count_invoices(session_factory) == 1


def test_document_without_a_draft_cannot_be_confirmed(client, session_factory):
    new_id = upload(client)

    response = confirm(client, new_id)
    assert response.status_code == 409
    assert count_invoices(session_factory) == 0


def test_foreign_and_missing_documents_look_the_same(client, document_id, other_headers):
    foreign = confirm(client, document_id, headers=other_headers)
    missing = confirm(client, uuid4())
    assert foreign.status_code == missing.status_code == 404
    assert foreign.json() == missing.json()


def test_authentication_is_required(anonymous_client):
    response = confirm(anonymous_client, uuid4())
    assert response.status_code == 401


@pytest.mark.parametrize(
    "changes", [{"total": "1189.00"}, {"supplier": ""}, {"issue_date": None}, {"tax": "-1.00"}]
)
def test_invalid_reviewed_fields_create_nothing(client, document_id, session_factory, changes):
    response = confirm(client, document_id, REVIEWED | changes)
    assert response.status_code == 422
    assert count_invoices(session_factory) == 0


@pytest.mark.parametrize("category", [None, "", "snacks"])
def test_confirmed_invoice_needs_a_known_category(client, document_id, session_factory, category):
    response = confirm(client, document_id, REVIEWED | {"category": category})
    assert response.status_code == 422
    assert count_invoices(session_factory) == 0


def test_possible_duplicate_does_not_block(client, document_id):
    client.post("/invoices", json=REVIEWED)

    response = confirm(client, document_id)
    assert response.status_code == 201


def test_future_issue_date_does_not_block(client, document_id):
    future = {"issue_date": "2999-01-01"}

    response = confirm(client, document_id, REVIEWED | future)
    assert response.status_code == 201


def get_listed_document(client, document_id):
    documents = client.get("/documents").json()
    return next(document for document in documents if document["id"] == document_id)


def test_document_status_follows_the_review(client, session_factory):
    new_id = upload(client)
    uploaded = get_listed_document(client, new_id)
    assert (uploaded["status"], uploaded["invoice_id"]) == ("uploaded", None)

    add_extraction(new_id, session_factory)
    extracted = get_listed_document(client, new_id)
    assert (extracted["status"], extracted["invoice_id"]) == ("extracted", None)

    invoice = confirm(client, new_id).json()
    confirmed = get_listed_document(client, new_id)
    assert (confirmed["status"], confirmed["invoice_id"]) == ("confirmed", invoice["id"])
