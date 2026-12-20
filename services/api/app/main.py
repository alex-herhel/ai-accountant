from datetime import datetime, timezone
from typing import Annotated
from uuid import UUID, uuid4

import jwt
from fastapi import Depends, FastAPI, HTTPException, Query, Request, status
from fastapi.responses import FileResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.checks import check_draft
from app.constants import FILENAME_MAX_LENGTH
from app.database import get_db
from app.documents import document_path, read_pdf, save_document
from app.documents_constants import PDF_MEDIA_TYPE
from app.extraction import extract_invoice
from app.extraction_constants import EXTRACTION_NOT_FOUND_MESSAGE
from app.main_constants import (
    API_TITLE,
    API_VERSION,
    DOCUMENT_NOT_FOUND_MESSAGE,
    INVALID_CREDENTIALS_MESSAGE,
    INVALID_TOKEN_MESSAGE,
    NOT_AUTHENTICATED_MESSAGE,
    PDF_FILENAME_PATTERN,
    PDF_UPLOAD_OPENAPI,
)
from app.models import Document, Extraction, Invoice, User
from app.schemas import (
    DocumentResponse,
    ExtractionResponse,
    InvoiceCreate,
    InvoiceDraft,
    InvoiceResponse,
    LoginRequest,
    TokenResponse,
    UserResponse,
)
from app.security import create_access_token, decode_access_token, verify_password

app = FastAPI(title=API_TITLE, version=API_VERSION)
bearer = HTTPBearer(auto_error=False)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/auth/token", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=INVALID_CREDENTIALS_MESSAGE)
    return TokenResponse(access_token=create_access_token(user.id))


def current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise HTTPException(status_code=401, detail=NOT_AUTHENTICATED_MESSAGE)
    try:
        user_id = decode_access_token(credentials.credentials)
    except (jwt.InvalidTokenError, ValueError, RuntimeError) as exc:
        raise HTTPException(status_code=401, detail=INVALID_TOKEN_MESSAGE) from exc
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=401, detail=INVALID_TOKEN_MESSAGE)
    return user


@app.get("/users/me", response_model=UserResponse)
def me(user: User = Depends(current_user)) -> User:
    return user


@app.get("/invoices", response_model=list[InvoiceResponse])
def list_invoices(
    user: User = Depends(current_user), db: Session = Depends(get_db)
) -> list[Invoice]:
    return list(db.scalars(select(Invoice).where(Invoice.owner_id == user.id).order_by(Invoice.issue_date.desc())))


@app.post("/invoices", response_model=InvoiceResponse, status_code=201)
def create_invoice(
    payload: InvoiceCreate,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> Invoice:
    invoice = Invoice(owner_id=user.id, **payload.model_dump())
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice


async def uploaded_pdf(request: Request, _user: User = Depends(current_user)) -> bytes:
    # Depends on current_user so that the body is read only after authentication.
    return await read_pdf(request)


@app.post("/documents", response_model=DocumentResponse, status_code=201, openapi_extra=PDF_UPLOAD_OPENAPI)
def upload_document(
    filename: Annotated[str, Query(max_length=FILENAME_MAX_LENGTH, pattern=PDF_FILENAME_PATTERN)],
    user: User = Depends(current_user),
    content: bytes = Depends(uploaded_pdf),
    db: Session = Depends(get_db),
) -> Document:
    document = Document(id=uuid4(), owner_id=user.id, filename=filename, size_bytes=len(content))
    path = save_document(document.id, content)
    try:
        db.add(document)
        db.commit()
    except Exception:
        path.unlink(missing_ok=True)
        raise
    db.refresh(document)
    return document


@app.get("/documents", response_model=list[DocumentResponse])
def list_documents(
    user: User = Depends(current_user), db: Session = Depends(get_db)
) -> list[Document]:
    return list(
        db.scalars(select(Document).where(Document.owner_id == user.id).order_by(Document.created_at.desc()))
    )


def own_document(
    document_id: UUID, user: User = Depends(current_user), db: Session = Depends(get_db)
) -> Document:
    document = db.scalar(select(Document).where(Document.id == document_id, Document.owner_id == user.id))
    # Same answer for a missing document and someone else's, so IDs cannot be probed.
    if document is None or not document_path(document.id).is_file():
        raise HTTPException(status_code=404, detail=DOCUMENT_NOT_FOUND_MESSAGE)
    return document


@app.get("/documents/{document_id}/content", response_class=FileResponse)
def download_document(document: Document = Depends(own_document)) -> FileResponse:
    return FileResponse(
        document_path(document.id),
        media_type=PDF_MEDIA_TYPE,
        filename=document.filename,
        headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store"},
    )


def extraction_response(extraction: Extraction, document: Document, db: Session) -> ExtractionResponse:
    # Checked on every read, so a duplicate recorded after the extraction is also reported.
    invoices = db.scalars(select(Invoice).where(Invoice.owner_id == document.owner_id)).all()
    draft = InvoiceDraft.model_validate(extraction)
    return ExtractionResponse(
        **draft.model_dump(),
        document_id=extraction.document_id,
        issues=extraction.issues,
        warnings=check_draft(draft, invoices, datetime.now(timezone.utc).date()),
        model=extraction.model,
        created_at=extraction.created_at,
    )


@app.post("/documents/{document_id}/extraction", response_model=ExtractionResponse)
def create_extraction(
    document: Document = Depends(own_document), db: Session = Depends(get_db)
) -> ExtractionResponse:
    """Reads the invoice fields once. Repeated calls return the saved draft without a new paid request."""
    by_document = select(Extraction).where(Extraction.document_id == document.id)
    existing = db.scalar(by_document)
    if existing is not None:
        return extraction_response(existing, document, db)

    # End the transaction so that no database connection is held during the slow external call.
    db.commit()
    result = extract_invoice(document_path(document.id).read_bytes())

    extraction = Extraction(
        document_id=document.id,
        **result.draft.model_dump(),
        **result.model_dump(exclude={"draft"}),
    )
    db.add(extraction)
    try:
        db.commit()
    except IntegrityError:
        # A parallel request saved its result first.
        db.rollback()
        return extraction_response(db.scalars(by_document).one(), document, db)
    db.refresh(extraction)
    return extraction_response(extraction, document, db)


@app.get("/documents/{document_id}/extraction", response_model=ExtractionResponse)
def get_extraction(
    document: Document = Depends(own_document), db: Session = Depends(get_db)
) -> ExtractionResponse:
    extraction = db.scalar(select(Extraction).where(Extraction.document_id == document.id))
    if extraction is None:
        raise HTTPException(status_code=404, detail=EXTRACTION_NOT_FOUND_MESSAGE)
    return extraction_response(extraction, document, db)
