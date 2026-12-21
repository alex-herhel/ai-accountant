from uuid import UUID, uuid4

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.documents import storage
from app.documents.constants import (
    CONFIRMED_STATUS,
    DOCUMENT_NOT_FOUND_MESSAGE,
    EXTRACTED_STATUS,
    UPLOADED_STATUS,
)
from app.documents.models import Document
from app.documents.schemas import DocumentResponse, DocumentStatus
from app.extraction.models import Extraction
from app.invoices.models import Invoice


def create_document(filename: str, content: bytes, owner_id: UUID, db: Session) -> Document:
    document_id = uuid4()
    size_bytes = len(content)
    document = Document(id=document_id, owner_id=owner_id, filename=filename, size_bytes=size_bytes)

    storage.save(document_id, content)
    try:
        db.add(document)
        db.commit()
    except Exception:
        storage.delete(document_id)
        raise

    db.refresh(document)
    return document


def get_status(extraction_id: UUID | None, invoice_id: UUID | None) -> DocumentStatus:
    if invoice_id is not None:
        return CONFIRMED_STATUS
    if extraction_id is not None:
        return EXTRACTED_STATUS
    return UPLOADED_STATUS


def build_document_response(
    document: Document, extraction_id: UUID | None, invoice_id: UUID | None
) -> DocumentResponse:
    response = DocumentResponse.model_validate(document)
    response.status = get_status(extraction_id, invoice_id)
    response.invoice_id = invoice_id
    return response


def list_documents(owner_id: UUID, db: Session) -> list[DocumentResponse]:
    newest_first = Document.created_at.desc()
    query = (
        select(Document, Extraction.id, Invoice.id)
        .outerjoin(Extraction, Extraction.document_id == Document.id)
        .outerjoin(Invoice, Invoice.document_id == Document.id)
        .where(Document.owner_id == owner_id)
        .order_by(newest_first)
    )
    rows = db.execute(query)
    return [build_document_response(*row) for row in rows]


def get_document(document_id: UUID, owner_id: UUID, db: Session) -> Document:
    query = select(Document).where(Document.id == document_id, Document.owner_id == owner_id)
    document = db.scalar(query)
    path = storage.get_path(document_id)

    # The same answer for a missing document and someone else's, so IDs cannot be probed.
    if document is None or not path.is_file():
        raise HTTPException(status.HTTP_404_NOT_FOUND, DOCUMENT_NOT_FOUND_MESSAGE)

    return document
