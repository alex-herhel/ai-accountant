from uuid import UUID

from fastapi import APIRouter, status

from app.auth.dependencies import CurrentUser
from app.core.database import Database
from app.documents.dependencies import OwnDocument
from app.invoices import service
from app.invoices.models import Invoice
from app.invoices.schemas import InvoiceCreate, InvoiceResponse, ReviewedInvoice

router = APIRouter()


@router.get("/invoices", response_model=list[InvoiceResponse])
def list_invoices(user: CurrentUser, db: Database) -> list[Invoice]:
    return service.list_invoices(user.id, db)


@router.get("/invoices/{invoice_id}", response_model=InvoiceResponse)
def get_invoice(invoice_id: UUID, user: CurrentUser, db: Database) -> Invoice:
    return service.get_invoice(invoice_id, user.id, db)


@router.post("/invoices", response_model=InvoiceResponse, status_code=status.HTTP_201_CREATED)
def create_invoice(payload: InvoiceCreate, user: CurrentUser, db: Database) -> Invoice:
    return service.create_invoice(payload, user.id, db)


@router.post(
    "/documents/{document_id}/invoice",
    response_model=InvoiceResponse,
    status_code=status.HTTP_201_CREATED,
)
def confirm_draft(payload: ReviewedInvoice, document: OwnDocument, db: Database) -> Invoice:
    """Creates the invoice from the reviewed draft of the document; a document gives one invoice."""
    return service.confirm_draft(document, payload, db)
