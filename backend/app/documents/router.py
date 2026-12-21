from fastapi import APIRouter, status
from fastapi.responses import FileResponse

from app.auth.dependencies import CurrentUser
from app.core.database import Database
from app.documents import service, storage
from app.documents.constants import DOWNLOAD_HEADERS, PDF_MEDIA_TYPE, PDF_UPLOAD_OPENAPI
from app.documents.dependencies import OwnDocument, PdfFilename, UploadedPdf
from app.documents.models import Document
from app.documents.schemas import DocumentResponse

router = APIRouter()


@router.post(
    "/documents",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
    openapi_extra=PDF_UPLOAD_OPENAPI,
)
def upload_document(filename: PdfFilename, user: CurrentUser, content: UploadedPdf, db: Database) -> Document:
    return service.create_document(filename, content, user.id, db)


@router.get("/documents", response_model=list[DocumentResponse])
def list_documents(user: CurrentUser, db: Database) -> list[DocumentResponse]:
    return service.list_documents(user.id, db)


@router.get("/documents/{document_id}/content", response_class=FileResponse)
def download_document(document: OwnDocument) -> FileResponse:
    path = storage.get_path(document.id)
    return FileResponse(path, media_type=PDF_MEDIA_TYPE, filename=document.filename, headers=DOWNLOAD_HEADERS)
