from typing import Annotated
from uuid import UUID

from fastapi import Depends, Query, Request

from app.auth.dependencies import CurrentUser
from app.core.database import Database
from app.documents import service
from app.documents.constants import FILENAME_MAX_LENGTH, PDF_FILENAME_PATTERN
from app.documents.models import Document
from app.documents.validation import read_pdf


async def get_uploaded_pdf(request: Request, _user: CurrentUser) -> bytes:
    # Depends on the current user so that the body is read only after authentication.
    return await read_pdf(request)


def get_own_document(document_id: UUID, user: CurrentUser, db: Database) -> Document:
    return service.get_document(document_id, user.id, db)


PdfFilename = Annotated[str, Query(max_length=FILENAME_MAX_LENGTH, pattern=PDF_FILENAME_PATTERN)]
UploadedPdf = Annotated[bytes, Depends(get_uploaded_pdf)]
OwnDocument = Annotated[Document, Depends(get_own_document)]
