from fastapi import APIRouter, status

from app.auth.dependencies import CurrentUser
from app.core.database import Database
from app.invoices import service
from app.invoices.models import Invoice
from app.invoices.schemas import InvoiceCreate, InvoiceResponse

router = APIRouter()


@router.get("/invoices", response_model=list[InvoiceResponse])
def list_invoices(user: CurrentUser, db: Database) -> list[Invoice]:
    return service.list_invoices(user.id, db)


@router.post("/invoices", response_model=InvoiceResponse, status_code=status.HTTP_201_CREATED)
def create_invoice(payload: InvoiceCreate, user: CurrentUser, db: Database) -> Invoice:
    return service.create_invoice(payload, user.id, db)
