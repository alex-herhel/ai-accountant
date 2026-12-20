from uuid import UUID, uuid4

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.documents import storage
from app.documents.constants import DOCUMENT_NOT_FOUND_MESSAGE
from app.documents.models import Document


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


def list_documents(owner_id: UUID, db: Session) -> list[Document]:
    newest_first = Document.created_at.desc()
    query = select(Document).where(Document.owner_id == owner_id).order_by(newest_first)
    documents = db.scalars(query)
    return list(documents)


def get_document(document_id: UUID, owner_id: UUID, db: Session) -> Document:
    query = select(Document).where(Document.id == document_id, Document.owner_id == owner_id)
    document = db.scalar(query)
    path = storage.get_path(document_id)

    # The same answer for a missing document and someone else's, so IDs cannot be probed.
    if document is None or not path.is_file():
        raise HTTPException(status.HTTP_404_NOT_FOUND, DOCUMENT_NOT_FOUND_MESSAGE)

    return document
