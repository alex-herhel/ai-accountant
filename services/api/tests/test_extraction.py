import json
from uuid import uuid4

import anthropic
import httpx2
import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import extraction
from app.config import settings
from app.database import Base, get_db
from app.main import app
from app.models import Extraction, Invoice, User
from app.security import create_access_token

PDF = b"%PDF-1.7\nsynthetic invoice\n%%EOF\n"
FIELDS = {
    "supplier": "Synthetic Supplies",
    "invoice_number": "S-100",
    "issue_date": "2026-11-05",
    "currency": "EUR",
    "subtotal": "1000.00",
    "tax": "190.00",
    "total": "1190.00",
    "ambiguous_fields": [],
}


class FakeClaude:
    """Answers the SDK's real HTTP requests, so no test reaches the network."""

    def __init__(self):
        self.requests = []
        self.status = 200
        self.stop_reason = "end_turn"
        self.text = json.dumps(FIELDS)
        self.error = None

    def answer(self, **changes):
        self.text = json.dumps(FIELDS | changes)

    def __call__(self, request):
        self.requests.append(json.loads(request.content))
        if self.error:
            raise self.error
        if self.status != 200:
            return httpx2.Response(self.status, json={"type": "error", "error": {"type": "e", "message": "m"}})
        return httpx2.Response(
            200,
            json={
                "id": "msg_test",
                "type": "message",
                "role": "assistant",
                "model": "claude-haiku-5-5",
                "content": [
                    {"type": "thinking", "thinking": "", "signature": "s"},
                    {"type": "text", "text": self.text},
                ],
                "stop_reason": self.stop_reason,
                "stop_sequence": None,
                "usage": {"input_tokens": 2000, "output_tokens": 150},
            },
        )


@pytest.fixture
def claude(monkeypatch):
    fake = FakeClaude()

    def create_client():
        http_client = httpx2.Client(transport=httpx2.MockTransport(fake))
        return anthropic.Anthropic(api_key="test", max_retries=0, http_client=http_client)

    monkeypatch.setattr(extraction, "create_client", create_client)
    return fake


@pytest.fixture
def factory(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "documents_dir", tmp_path)
    monkeypatch.setattr(settings, "jwt_secret", "synthetic-test-secret-with-enough-length")
    monkeypatch.setattr(settings, "anthropic_api_key", SecretStr(""))
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    yield sessionmaker(bind=engine, expire_on_commit=False)
    engine.dispose()


@pytest.fixture
def client(factory):
    with factory.begin() as db:
        owner = User(email="owner@example.com", password_hash="unused")
        db.add(owner)

    def override_db():
        with factory() as db:
            yield db

    app.dependency_overrides[get_db] = override_db
    headers = {"Authorization": f"Bearer {create_access_token(owner.id)}"}
    with TestClient(app, headers=headers) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def url(client):
    response = client.post(
        "/documents", params={"filename": "a.pdf"}, content=PDF, headers={"Content-Type": "application/pdf"}
    )
    return f"/documents/{response.json()['id']}/extraction"


def test_extraction_is_saved_as_a_draft_and_requested_once(client, claude, url, factory):
    assert client.get(url).status_code == 404

    response = client.post(url)
    assert response.status_code == 200
    body = response.json()
    assert {name: body[name] for name in FIELDS if name != "ambiguous_fields"} == {
        name: value for name, value in FIELDS.items() if name != "ambiguous_fields"
    }
    assert body["issues"] == {}

    assert client.post(url).json() == client.get(url).json() == body
    assert len(claude.requests) == 1
    with factory() as db:
        assert db.scalar(select(func.count()).select_from(Invoice)) == 0
        saved = db.scalars(select(Extraction)).one()
        assert (saved.model, saved.input_tokens, saved.output_tokens) == ("claude-haiku-5-5", 2000, 150)


def test_request_contains_the_pdf_and_a_strict_schema(client, claude, url):
    client.post(url)
    request = claude.requests[0]
    schema = request["output_config"]["format"]["schema"]
    assert request["model"] == settings.extraction_model
    assert request["messages"][0]["content"][0]["source"]["media_type"] == "application/pdf"
    assert schema["additionalProperties"] is False
    assert set(schema["required"]) == set(FIELDS)


@pytest.mark.parametrize(
    ("changes", "issues"),
    [
        ({"tax": None}, {"tax": "missing"}),
        ({"total": "1190.00", "ambiguous_fields": ["total"]}, {"total": "ambiguous"}),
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
    body = client.post(url).json()
    assert body["issues"] == issues
    for name in FIELDS.keys() - {"ambiguous_fields"}:
        assert body[name] == (None if name in issues else FIELDS[name])


@pytest.mark.parametrize(
    ("changes", "status_code"),
    [
        ({"status": 401}, 502),
        ({"status": 400}, 502),
        ({"status": 429}, 503),
        ({"status": 529}, 503),
        ({"error": httpx2.ConnectError("synthetic")}, 503),
        ({"error": httpx2.ReadTimeout("synthetic")}, 503),
        ({"stop_reason": "refusal"}, 502),
        ({"stop_reason": "max_tokens"}, 502),
        ({"text": "not json"}, 502),
        ({"text": "{}"}, 502),
    ],
)
def test_failure_saves_nothing_and_can_be_retried(client, claude, url, changes, status_code):
    original = dict(vars(claude))
    vars(claude).update(changes)
    assert client.post(url).status_code == status_code
    assert client.get(url).status_code == 404

    vars(claude).update({name: original[name] for name in changes})
    assert client.post(url).status_code == 200


def test_missing_api_key_is_reported(client, url):
    response = client.post(url)
    assert response.status_code == 503
    assert "AI_ACCOUNTANT_ANTHROPIC_API_KEY" in response.json()["detail"]


def test_another_users_document_is_not_sent_to_the_model(client, claude, url, factory):
    with factory.begin() as db:
        other = User(email="other@example.com", password_hash="unused")
        db.add(other)
    headers = {"Authorization": f"Bearer {create_access_token(other.id)}"}

    assert client.post(url, headers=headers).status_code == 404
    assert client.get(url, headers=headers).status_code == 404
    assert client.post(f"/documents/{uuid4()}/extraction").status_code == 404
    assert claude.requests == []
