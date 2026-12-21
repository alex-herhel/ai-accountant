from datetime import date, datetime
from decimal import Decimal
from uuid import UUID, uuid4

from sqlalchemy import Date, DateTime, ForeignKey, Numeric, String, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from app.auth.models import User
from app.core.constants import (
    AMOUNT_DECIMAL_PLACES,
    AMOUNT_MAX_DIGITS,
    CATEGORY_MAX_LENGTH,
    CATEGORY_SOURCE_MAX_LENGTH,
    CONFIDENCE_DECIMAL_PLACES,
    CONFIDENCE_DIGITS,
    CURRENCY_CODE_LENGTH,
    INVOICE_NUMBER_MAX_LENGTH,
    SUPPLIER_MAX_LENGTH,
)
from app.core.database import Base
from app.documents.models import Document


class Invoice(Base):
    __tablename__ = "invoices"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    owner_id: Mapped[UUID] = mapped_column(ForeignKey(User.id, ondelete="CASCADE"), index=True)
    # The source document of a confirmed draft. Unique: one document gives at most one invoice.
    # The invoice is a financial record, so it stays when its document is deleted.
    document_id: Mapped[UUID | None] = mapped_column(
        ForeignKey(Document.id, ondelete="SET NULL"), unique=True, index=True
    )
    supplier: Mapped[str] = mapped_column(String(SUPPLIER_MAX_LENGTH))
    invoice_number: Mapped[str] = mapped_column(String(INVOICE_NUMBER_MAX_LENGTH))
    issue_date: Mapped[date] = mapped_column(Date)
    currency: Mapped[str] = mapped_column(String(CURRENCY_CODE_LENGTH))
    subtotal: Mapped[Decimal] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    tax: Mapped[Decimal] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    total: Mapped[Decimal] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    # Empty for invoices created before categories existed.
    category: Mapped[str | None] = mapped_column(String(CATEGORY_MAX_LENGTH))
    # What the system proposed for a confirmed draft, kept next to the user's choice, so that a
    # correction stays visible. Empty for invoices created without a draft.
    suggested_category: Mapped[str | None] = mapped_column(String(CATEGORY_MAX_LENGTH))
    category_confidence: Mapped[Decimal | None] = mapped_column(
        Numeric(CONFIDENCE_DIGITS, CONFIDENCE_DECIMAL_PLACES)
    )
    category_source: Mapped[str | None] = mapped_column(String(CATEGORY_SOURCE_MAX_LENGTH))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
