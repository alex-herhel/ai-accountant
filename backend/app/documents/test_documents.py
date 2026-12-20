from uuid import uuid4

import pytest
from sqlalchemy.orm import Session

from app.core.config import settings
from app.documents.constants import MAX_DOCUMENT_BYTES

PDF = b"%PDF-1.7\nsynthetic invoice\n%%EOF\n"


def upload(client, content=PDF, filename="invoice.pdf", media_type="application/pdf"):
    headers = {"Content-Type": media_type}
    return client.post("/documents", params={"filename": filename}, content=content, headers=headers)


def get_stored_names():
    return [path.name for path in settings.documents_dir.glob("*")]


def test_uploaded_document_is_stored_and_listed(client):
    response = upload(client, filename="Rechnung März.PDF")
    assert response.status_code == 201

    document = response.json()
    assert document["filename"] == "Rechnung März.PDF"
    assert document["size_bytes"] == len(PDF)
    assert get_stored_names() == [f"{document['id']}.pdf"]

    listed = client.get("/documents")
    assert listed.json() == [document]


def test_document_is_downloaded_unchanged(client):
    document_id = upload(client).json()["id"]

    response = client.get(f"/documents/{document_id}/content")
    assert response.content == PDF
    assert response.headers["content-type"] == "application/pdf"
    assert response.headers["content-disposition"].startswith("attachment")


def test_list_is_private_to_the_owner(client, other_headers):
    upload(client)

    response = client.get("/documents", headers=other_headers)
    assert response.json() == []


def test_foreign_and_missing_documents_look_the_same(client, other_headers):
    document_id = upload(client).json()["id"]

    foreign = client.get(f"/documents/{document_id}/content", headers=other_headers)
    missing = client.get(f"/documents/{uuid4()}/content", headers=other_headers)
    assert foreign.status_code == missing.status_code == 404
    assert foreign.json() == missing.json()


def test_upload_requires_authentication(anonymous_client):
    response = upload(anonymous_client)
    assert response.status_code == 401
    assert get_stored_names() == []


@pytest.mark.parametrize("path", ["/documents", f"/documents/{uuid4()}/content"])
def test_reading_requires_authentication(anonymous_client, path):
    response = anonymous_client.get(path)
    assert response.status_code == 401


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
def test_invalid_content_is_rejected(client, content, media_type, status_code):
    response = upload(client, content=content, media_type=media_type)
    assert response.status_code == status_code
    assert get_stored_names() == []


def test_document_of_maximum_size_is_accepted(client):
    padding = b"0" * (MAX_DOCUMENT_BYTES - len(PDF))
    content = b"%PDF-" + padding + PDF.removeprefix(b"%PDF-")

    response = upload(client, content=content)
    assert response.status_code == 201


@pytest.mark.parametrize(
    "filename",
    ["", ".pdf", "invoice.txt", "../invoice.pdf", "a\\b.pdf", "a\nb.pdf", "invoice.pdf\n", "a" * 252 + ".pdf"],
)
def test_invalid_filename_is_rejected(client, filename):
    response = upload(client, filename=filename)
    assert response.status_code == 422
    assert get_stored_names() == []


def test_file_is_removed_when_database_write_fails(client, monkeypatch):
    def fail(_session):
        raise RuntimeError("synthetic database failure")

    monkeypatch.setattr(Session, "commit", fail)

    response = upload(client)
    assert response.status_code == 500
    assert get_stored_names() == []
