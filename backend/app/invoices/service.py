from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.invoices.models import Invoice
from app.invoices.schemas import InvoiceCreate


def list_invoices(owner_id: UUID, db: Session) -> list[Invoice]:
    newest_first = Invoice.issue_date.desc()
    query = select(Invoice).where(Invoice.owner_id == owner_id).order_by(newest_first)
    invoices = db.scalars(query)
    return list(invoices)


def create_invoice(payload: InvoiceCreate, owner_id: UUID, db: Session) -> Invoice:
    fields = payload.model_dump()
    invoice = Invoice(owner_id=owner_id, **fields)
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice
