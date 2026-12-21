from datetime import date, datetime
from decimal import Decimal
from uuid import UUID, uuid4

from sqlalchemy import JSON, Date, DateTime, ForeignKey, Integer, Numeric, String, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.constants import (
    AMOUNT_DECIMAL_PLACES,
    AMOUNT_MAX_DIGITS,
    CATEGORY_MAX_LENGTH,
    CONFIDENCE_DECIMAL_PLACES,
    CONFIDENCE_DIGITS,
    CURRENCY_CODE_LENGTH,
    INVOICE_NUMBER_MAX_LENGTH,
    SUPPLIER_MAX_LENGTH,
)
from app.core.database import Base
from app.documents.models import Document
from app.extraction.constants import MODEL_ID_MAX_LENGTH


class Extraction(Base):
    """Fields read from a document by a model: an unverified draft, not an invoice."""

    __tablename__ = "extractions"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    document_id: Mapped[UUID] = mapped_column(
        ForeignKey(Document.id, ondelete="CASCADE"), unique=True, index=True
    )
    supplier: Mapped[str | None] = mapped_column(String(SUPPLIER_MAX_LENGTH))
    invoice_number: Mapped[str | None] = mapped_column(String(INVOICE_NUMBER_MAX_LENGTH))
    issue_date: Mapped[date | None] = mapped_column(Date)
    currency: Mapped[str | None] = mapped_column(String(CURRENCY_CODE_LENGTH))
    subtotal: Mapped[Decimal | None] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    tax: Mapped[Decimal | None] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    total: Mapped[Decimal | None] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    issues: Mapped[dict[str, str]] = mapped_column(JSON)
    # The model's own category guess; history and rules take precedence over it.
    category: Mapped[str | None] = mapped_column(String(CATEGORY_MAX_LENGTH))
    category_confidence: Mapped[Decimal | None] = mapped_column(
        Numeric(CONFIDENCE_DIGITS, CONFIDENCE_DECIMAL_PLACES)
    )
    model: Mapped[str] = mapped_column(String(MODEL_ID_MAX_LENGTH))
    input_tokens: Mapped[int] = mapped_column(Integer)
    output_tokens: Mapped[int] = mapped_column(Integer)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
