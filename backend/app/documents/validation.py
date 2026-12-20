"""Checks an uploaded PDF while receiving it."""

from fastapi import HTTPException, Request, status

from app.documents.constants import (
    DOCUMENT_TOO_LARGE_MESSAGE,
    INVALID_PDF_MESSAGE,
    MAX_DOCUMENT_BYTES,
    PDF_END_MARKER,
    PDF_END_SEARCH_BYTES,
    PDF_HEADER,
    PDF_MEDIA_TYPE,
    UNSUPPORTED_MEDIA_TYPE_MESSAGE,
)


def check_media_type(request: Request) -> None:
    content_type = request.headers.get("content-type", "")
    media_type = content_type.split(";")[0].strip().lower()
    if media_type != PDF_MEDIA_TYPE:
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, UNSUPPORTED_MEDIA_TYPE_MESSAGE)


async def read_limited_body(request: Request) -> bytes:
    # Count received bytes instead of trusting Content-Length, which the client controls.
    content = bytearray()
    async for chunk in request.stream():
        content.extend(chunk)
        if len(content) > MAX_DOCUMENT_BYTES:
            raise HTTPException(status.HTTP_413_CONTENT_TOO_LARGE, DOCUMENT_TOO_LARGE_MESSAGE)
    return bytes(content)


def check_pdf(content: bytes) -> None:
    ending = content[-PDF_END_SEARCH_BYTES:]
    if not content.startswith(PDF_HEADER) or PDF_END_MARKER not in ending:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, INVALID_PDF_MESSAGE)


async def read_pdf(request: Request) -> bytes:
    check_media_type(request)
    content = await read_limited_body(request)
    check_pdf(content)
    return content
