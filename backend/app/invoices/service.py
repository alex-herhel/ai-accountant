from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.categories.schemas import CategorySuggestion
from app.categories.service import suggest_category
from app.documents.models import Document
from app.extraction.models import Extraction
from app.invoices.constants import (
    ALREADY_CONFIRMED_MESSAGE,
    DRAFT_REQUIRED_MESSAGE,
    INVOICE_NOT_FOUND_MESSAGE,
)
from app.invoices.models import Invoice
from app.invoices.schemas import InvoiceCreate


def list_invoices(owner_id: UUID, db: Session) -> list[Invoice]:
    newest_first = Invoice.issue_date.desc()
    query = select(Invoice).where(Invoice.owner_id == owner_id).order_by(newest_first)
    invoices = db.scalars(query)
    return list(invoices)


def get_invoice(invoice_id: UUID, owner_id: UUID, db: Session) -> Invoice:
    query = select(Invoice).where(Invoice.id == invoice_id, Invoice.owner_id == owner_id)
    invoice = db.scalar(query)
    # A foreign invoice gets the same answer as a missing one, so its existence stays hidden.
    if invoice is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, INVOICE_NOT_FOUND_MESSAGE)

    return invoice


def create_invoice(payload: InvoiceCreate, owner_id: UUID, db: Session) -> Invoice:
    fields = payload.model_dump()
    invoice = Invoice(owner_id=owner_id, **fields)
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice


def find_draft(document_id: UUID, db: Session) -> Extraction | None:
    query = select(Extraction).where(Extraction.document_id == document_id)
    return db.scalar(query)


def has_invoice(document_id: UUID, db: Session) -> bool:
    query = select(Invoice.id).where(Invoice.document_id == document_id)
    invoice_id = db.scalar(query)
    return invoice_id is not None


def save_confirmed_invoice(invoice: Invoice, db: Session) -> Invoice:
    db.add(invoice)
    try:
        db.commit()
    except IntegrityError:
        # A parallel request confirmed the same document first.
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, ALREADY_CONFIRMED_MESSAGE)

    db.refresh(invoice)
    return invoice


def build_confirmed_invoice(
    document: Document, payload: InvoiceCreate, suggestion: CategorySuggestion
) -> Invoice:
    fields = payload.model_dump()
    return Invoice(
        owner_id=document.owner_id,
        document_id=document.id,
        **fields,
        suggested_category=suggestion.category,
        category_confidence=suggestion.confidence,
        category_source=suggestion.source,
    )


def confirm_draft(document: Document, payload: InvoiceCreate, db: Session) -> Invoice:
    """Creates the invoice from the fields the user reviewed.

    The extraction is left unchanged, so what the model proposed stays next to what the user
    confirmed. Warnings about duplicates or dates do not block: the user has seen them.
    """
    draft = find_draft(document.id, db)
    if draft is None:
        raise HTTPException(status.HTTP_409_CONFLICT, DRAFT_REQUIRED_MESSAGE)

    if has_invoice(document.id, db):
        raise HTTPException(status.HTTP_409_CONFLICT, ALREADY_CONFIRMED_MESSAGE)

    # The same suggestion as on the review page, from the supplier the model read.
    suggestion = suggest_category(draft.supplier, document.owner_id, db)
    invoice = build_confirmed_invoice(document, payload, suggestion)
    return save_confirmed_invoice(invoice, db)
