from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.config import settings
from app.database import Base, get_db
from app.documents_constants import MAX_DOCUMENT_BYTES
from app.main import app
from app.models import User
from app.security import create_access_token

PDF = b"%PDF-1.7\nsynthetic invoice\n%%EOF\n"


@pytest.fixture
def storage(monkeypatch, tmp_path):
    path = tmp_path / "documents"
    monkeypatch.setattr(settings, "documents_dir", path)
    monkeypatch.setattr(settings, "jwt_secret", "synthetic-test-secret-with-enough-length")
    return path


@pytest.fixture
def users(storage):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    Base.metadata.create_all(engine)
    with factory.begin() as db:
        owner = User(email="owner@example.com", password_hash="unused")
        other = User(email="other@example.com", password_hash="unused")
        db.add_all([owner, other])

    def override_db():
        with factory() as db:
            yield db

    app.dependency_overrides[get_db] = override_db
    yield {
        name: {"Authorization": f"Bearer {create_access_token(user.id)}"}
        for name, user in {"owner": owner, "other": other}.items()
    }
    app.dependency_overrides.clear()
    engine.dispose()


@pytest.fixture
def client(users):
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client


def upload(client, headers, content=PDF, filename="invoice.pdf", media_type="application/pdf"):
    return client.post(
        "/documents", params={"filename": filename}, content=content, headers={**headers, "Content-Type": media_type}
    )


def stored_files(storage):
    return list(storage.glob("*")) if storage.exists() else []


def test_upload_list_and_download(client, users, storage):
    response = upload(client, users["owner"], filename="Rechnung März.PDF")
    assert response.status_code == 201
    document = response.json()
    assert (document["filename"], document["size_bytes"]) == ("Rechnung März.PDF", len(PDF))
    assert [path.name for path in stored_files(storage)] == [f"{document['id']}.pdf"]

    assert client.get("/documents", headers=users["owner"]).json() == [document]

    download = client.get(f"/documents/{document['id']}/content", headers=users["owner"])
    assert download.content == PDF
    assert download.headers["content-type"] == "application/pdf"
    assert download.headers["content-disposition"].startswith("attachment")


def test_documents_are_private_to_their_owner(client, users):
    document_id = upload(client, users["owner"]).json()["id"]

    assert client.get("/documents", headers=users["other"]).json() == []
    foreign = client.get(f"/documents/{document_id}/content", headers=users["other"])
    missing = client.get(f"/documents/{uuid4()}/content", headers=users["other"])
    assert foreign.status_code == missing.status_code == 404
    assert foreign.json() == missing.json()


def test_authentication_is_required(client, storage):
    assert upload(client, {}).status_code == 401
    assert client.get("/documents").status_code == 401
    assert client.get(f"/documents/{uuid4()}/content").status_code == 401
    assert stored_files(storage) == []


@pytest.mark.parametrize(
    ("content", "media_type", "status_code"),
    [
        (PDF, "text/plain", 415),
        (b"", "application/pdf", 422),
        (b"<html>%%EOF</html>", "application/pdf", 422),
        (b"%PDF-1.7\ntruncated", "application/pdf", 422),
        (PDF + b"0" * MAX_DOCUMENT_BYTES, "application/pdf", 413),
    ],
)
def test_invalid_content_is_rejected(client, users, storage, content, media_type, status_code):
    assert upload(client, users["owner"], content=content, media_type=media_type).status_code == status_code
    assert stored_files(storage) == []


def test_document_of_maximum_size_is_accepted(client, users):
    content = PDF[:9] + b"0" * (MAX_DOCUMENT_BYTES - len(PDF)) + PDF[9:]
    assert upload(client, users["owner"], content=content).status_code == 201


@pytest.mark.parametrize(
    "filename", ["", ".pdf", "invoice.txt", "../invoice.pdf", "a\\b.pdf", "a\nb.pdf", "invoice.pdf\n", "a" * 252 + ".pdf"]
)
def test_invalid_filename_is_rejected(client, users, storage, filename):
    assert upload(client, users["owner"], filename=filename).status_code == 422
    assert stored_files(storage) == []


def test_file_is_removed_when_database_write_fails(client, users, storage, monkeypatch):
    def fail(_session):
        raise RuntimeError("synthetic database failure")

    monkeypatch.setattr(Session, "commit", fail)
    assert upload(client, users["owner"]).status_code == 500
    assert stored_files(storage) == []
