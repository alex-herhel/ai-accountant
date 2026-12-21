from datetime import datetime, timezone
from uuid import UUID

from anthropic.types import Message
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.categories.service import suggest_category
from app.checks.service import check_draft
from app.documents import storage
from app.documents.models import Document
from app.extraction.claude_client import request_extraction
from app.extraction.constants import EXTRACTION_NOT_FOUND_MESSAGE
from app.extraction.field_validation import parse_answer, validate_fields
from app.extraction.models import Extraction
from app.extraction.schemas import ExtractionResponse
from app.invoices.schemas import InvoiceDraft
from app.invoices.service import list_invoices


def find_extraction(document_id: UUID, db: Session) -> Extraction | None:
    query = select(Extraction).where(Extraction.document_id == document_id)
    return db.scalar(query)


def build_extraction(document_id: UUID, message: Message) -> Extraction:
    model_invoice = parse_answer(message)
    validated = validate_fields(model_invoice)
    fields = validated.draft.model_dump()
    return Extraction(
        document_id=document_id,
        **fields,
        issues=validated.issues,
        category=validated.category,
        category_confidence=validated.category_confidence,
        model=message.model,
        input_tokens=message.usage.input_tokens,
        output_tokens=message.usage.output_tokens,
    )


def save_extraction(extraction: Extraction, db: Session) -> Extraction:
    document_id = extraction.document_id
    db.add(extraction)
    try:
        db.commit()
    except IntegrityError:
        # A parallel request saved its result first.
        db.rollback()
        return get_extraction(document_id, db)

    db.refresh(extraction)
    return extraction


def get_extraction(document_id: UUID, db: Session) -> Extraction:
    extraction = find_extraction(document_id, db)
    if extraction is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, EXTRACTION_NOT_FOUND_MESSAGE)
    return extraction


def extract_once(document: Document, db: Session) -> Extraction:
    """Returns the saved draft when there is one, so that a repeated call costs nothing."""
    existing = find_extraction(document.id, db)
    if existing is not None:
        return existing

    # End the transaction so that no database connection is held during the slow external call.
    db.commit()
    pdf = storage.read(document.id)
    message = request_extraction(pdf)
    extraction = build_extraction(document.id, message)
    return save_extraction(extraction, db)


def build_response(extraction: Extraction, owner_id: UUID, db: Session) -> ExtractionResponse:
    draft = InvoiceDraft.model_validate(extraction)
    fields = draft.model_dump()
    today = datetime.now(timezone.utc).date()
    # Checked on every read, so a duplicate recorded after the extraction is also reported.
    invoices = list_invoices(owner_id, db)
    warnings = check_draft(draft, invoices, today)
    category_suggestion = suggest_category(extraction, owner_id, db)
    return ExtractionResponse(
        **fields,
        document_id=extraction.document_id,
        issues=extraction.issues,
        warnings=warnings,
        category_suggestion=category_suggestion,
        model=extraction.model,
        created_at=extraction.created_at,
    )
