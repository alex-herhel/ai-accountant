from uuid import uuid4

import httpx2
import pytest
from sqlalchemy import select

from app.core.config import settings
from app.extraction import claude_client
from app.extraction.fake_claude import FIELDS, FakeClaude
from app.extraction.models import Extraction

PDF = b"%PDF-1.7\nsynthetic invoice\n%%EOF\n"


@pytest.fixture
def claude(monkeypatch):
    fake = FakeClaude()
    monkeypatch.setattr(claude_client, "create_client", fake.create_client)
    return fake


@pytest.fixture
def url(client):
    headers = {"Content-Type": "application/pdf"}
    response = client.post("/documents", params={"filename": "a.pdf"}, content=PDF, headers=headers)
    document_id = response.json()["id"]
    return f"/documents/{document_id}/extraction"


def get_fields(response):
    body = response.json()
    return {name: body[name] for name in FIELDS}


def test_extraction_returns_the_fields(client, claude, url):
    response = client.post(url)
    assert response.status_code == 200
    assert get_fields(response) == FIELDS
    assert response.json()["issues"] == {}


def test_extraction_is_missing_before_the_first_request(client, url):
    response = client.get(url)
    assert response.status_code == 404


def test_repeated_request_uses_the_saved_draft(client, claude, url):
    first = client.post(url)
    second = client.post(url)
    saved = client.get(url)
    assert first.json() == second.json() == saved.json()
    assert len(claude.requests) == 1


def test_extraction_does_not_create_an_invoice(client, claude, url):
    client.post(url)

    response = client.get("/invoices")
    assert response.json() == []


def test_model_and_usage_are_saved(client, claude, url, session_factory):
    client.post(url)

    with session_factory() as db:
        query = select(Extraction)
        extraction = db.scalars(query).one()
    assert extraction.model == "claude-haiku-5-5"
    assert extraction.input_tokens == 2000
    assert extraction.output_tokens == 150


def test_request_contains_the_pdf_and_a_strict_schema(client, claude, url):
    client.post(url)

    request = claude.requests[0]
    document = request["messages"][0]["content"][0]
    schema = request["output_config"]["format"]["schema"]
    assert request["model"] == settings.extraction_model
    assert document["source"]["media_type"] == "application/pdf"
    assert schema["additionalProperties"] is False
    assert set(schema["required"]) == {*FIELDS, "ambiguous_fields", "category", "category_confidence"}


@pytest.mark.parametrize(
    ("changes", "issues"),
    [
        ({"tax": None}, {"tax": "missing"}),
        ({"ambiguous_fields": ["total"]}, {"total": "ambiguous"}),
        ({"issue_date": "05.11.2026"}, {"issue_date": "invalid"}),
        ({"issue_date": "2026-02-30"}, {"issue_date": "invalid"}),
        ({"issue_date": "20261105"}, {"issue_date": "invalid"}),
        ({"total": "1.190,00"}, {"total": "invalid"}),
        ({"total": "NaN", "tax": "-5"}, {"total": "invalid", "tax": "invalid"}),
        ({"total": "10.005"}, {"total": "invalid"}),
        ({"currency": "Euro"}, {"currency": "invalid"}),
        ({"supplier": "  "}, {"supplier": "invalid"}),
        ({"supplier": "x" * 201, "currency": None}, {"supplier": "invalid", "currency": "missing"}),
    ],
)
def test_unusable_field_is_empty_with_a_reason(client, claude, url, changes, issues):
    claude.answer(**changes)

    response = client.post(url)
    unusable_fields = dict.fromkeys(issues)
    assert response.json()["issues"] == issues
    assert get_fields(response) == FIELDS | unusable_fields


def test_model_category_guess_is_suggested(client, claude, url):
    response = client.post(url)
    suggestion = response.json()["category_suggestion"]
    expected = {"category": "office_supplies", "confidence": 0.7, "source": "model", "needs_review": True}
    assert suggestion == expected


def test_model_confidence_is_capped(client, claude, url):
    claude.answer(category_confidence=0.99)

    response = client.post(url)
    assert response.json()["category_suggestion"]["confidence"] == 0.9


@pytest.mark.parametrize(
    "changes",
    [
        {"category_confidence": 1.5},
        {"category_confidence": -0.1},
        {"category": None},
        {"category_confidence": None},
    ],
)
def test_unusable_category_guess_is_dropped(client, claude, url, changes):
    claude.answer(**changes)

    response = client.post(url)
    suggestion = response.json()["category_suggestion"]
    assert (suggestion["category"], suggestion["source"]) == ("other", "none")


def test_category_outside_the_list_is_unusable(client, claude, url):
    claude.answer(category="snacks")

    response = client.post(url)
    assert response.status_code == 502


@pytest.mark.parametrize(
    ("attribute", "value", "status_code"),
    [
        ("status", 401, 502),
        ("status", 400, 502),
        ("status", 429, 503),
        ("status", 529, 503),
        ("connection_error", httpx2.ConnectError("synthetic"), 503),
        ("connection_error", httpx2.ReadTimeout("synthetic"), 503),
        ("stop_reason", "refusal", 502),
        ("stop_reason", "max_tokens", 502),
        ("text", "not json", 502),
        ("text", "{}", 502),
    ],
)
def test_failure_saves_nothing_and_can_be_retried(client, claude, url, attribute, value, status_code):
    working_value = getattr(claude, attribute)
    setattr(claude, attribute, value)
    failed = client.post(url)
    saved = client.get(url)
    assert failed.status_code == status_code
    assert saved.status_code == 404

    setattr(claude, attribute, working_value)
    retried = client.post(url)
    assert retried.status_code == 200


def test_missing_api_key_is_reported(client, url):
    response = client.post(url)
    assert response.status_code == 503
    assert "AI_ACCOUNTANT_ANTHROPIC_API_KEY" in response.json()["detail"]


def test_foreign_document_is_not_sent_to_the_model(client, claude, url, other_headers):
    created = client.post(url, headers=other_headers)
    read = client.get(url, headers=other_headers)
    assert created.status_code == read.status_code == 404
    assert claude.requests == []


def test_missing_document_is_not_sent_to_the_model(client, claude):
    response = client.post(f"/documents/{uuid4()}/extraction")
    assert response.status_code == 404
    assert claude.requests == []


def test_duplicate_recorded_later_is_reported(client, claude, url):
    before = client.post(url)
    assert before.json()["warnings"] == []

    invoice = client.post("/invoices", json=FIELDS).json()
    warning = client.get(url).json()["warnings"][0]
    assert warning["code"] == "duplicate_number"
    assert warning["invoice_ids"] == [invoice["id"]]


def test_foreign_invoice_is_not_reported_as_a_duplicate(client, claude, url, other_headers):
    client.post("/invoices", json=FIELDS, headers=other_headers)

    response = client.post(url)
    assert response.json()["warnings"] == []
