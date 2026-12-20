"""Receives PDF uploads and keeps the files outside the database."""

from pathlib import Path
from uuid import UUID

from fastapi import HTTPException, Request

from app.config import settings
from app.documents_constants import (
    DOCUMENT_TOO_LARGE_MESSAGE,
    INVALID_PDF_MESSAGE,
    MAX_DOCUMENT_BYTES,
    PDF_END_MARKER,
    PDF_END_SEARCH_BYTES,
    PDF_HEADER,
    PDF_MEDIA_TYPE,
    UNSUPPORTED_MEDIA_TYPE_MESSAGE,
)


async def read_pdf(request: Request) -> bytes:
    media_type = request.headers.get("content-type", "").split(";")[0].strip().lower()
    if media_type != PDF_MEDIA_TYPE:
        raise HTTPException(status_code=415, detail=UNSUPPORTED_MEDIA_TYPE_MESSAGE)

    # Count received bytes instead of trusting Content-Length, which the client controls.
    content = bytearray()
    async for chunk in request.stream():
        content.extend(chunk)
        if len(content) > MAX_DOCUMENT_BYTES:
            raise HTTPException(status_code=413, detail=DOCUMENT_TOO_LARGE_MESSAGE)

    if not content.startswith(PDF_HEADER) or PDF_END_MARKER not in content[-PDF_END_SEARCH_BYTES:]:
        raise HTTPException(status_code=422, detail=INVALID_PDF_MESSAGE)

    return bytes(content)


def document_path(document_id: UUID) -> Path:
    # The name comes only from the server-generated ID, never from the uploaded filename.
    return settings.documents_dir / f"{document_id}.pdf"


def save_document(document_id: UUID, content: bytes) -> Path:
    path = document_path(document_id)
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    try:
        path.write_bytes(content)
    except OSError:
        path.unlink(missing_ok=True)
        raise
    return path
