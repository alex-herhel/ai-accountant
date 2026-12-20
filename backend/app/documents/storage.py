"""Keeps PDF files on disk, outside the database."""

from pathlib import Path
from uuid import UUID

from app.core.config import settings
from app.documents.constants import PDF_FILE_NAME, STORAGE_DIR_MODE


def get_path(document_id: UUID) -> Path:
    # The name comes only from the server-generated ID, never from the uploaded filename.
    file_name = PDF_FILE_NAME.format(document_id=document_id)
    return settings.documents_dir / file_name


def save(document_id: UUID, content: bytes) -> None:
    path = get_path(document_id)
    path.parent.mkdir(mode=STORAGE_DIR_MODE, parents=True, exist_ok=True)
    try:
        path.write_bytes(content)
    except OSError:
        delete(document_id)
        raise


def delete(document_id: UUID) -> None:
    path = get_path(document_id)
    path.unlink(missing_ok=True)


def read(document_id: UUID) -> bytes:
    path = get_path(document_id)
    return path.read_bytes()
