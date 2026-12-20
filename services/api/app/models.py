from datetime import date, datetime, timezone
from decimal import Decimal
from uuid import UUID, uuid4

from sqlalchemy import JSON, Date, DateTime, ForeignKey, Integer, Numeric, String, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.constants import (
    AMOUNT_DECIMAL_PLACES,
    AMOUNT_MAX_DIGITS,
    CURRENCY_CODE_LENGTH,
    FILENAME_MAX_LENGTH,
    INVOICE_NUMBER_MAX_LENGTH,
    SUPPLIER_MAX_LENGTH,
)
from app.database import Base
from app.extraction_constants import MODEL_ID_MAX_LENGTH
from app.models_constants import EMAIL_MAX_LENGTH, PASSWORD_HASH_MAX_LENGTH


class User(Base):
    __tablename__ = "users"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    email: Mapped[str] = mapped_column(String(EMAIL_MAX_LENGTH), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(PASSWORD_HASH_MAX_LENGTH))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    invoices: Mapped[list["Invoice"]] = relationship(back_populates="owner")
    documents: Mapped[list["Document"]] = relationship(back_populates="owner")


class Invoice(Base):
    __tablename__ = "invoices"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    owner_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    supplier: Mapped[str] = mapped_column(String(SUPPLIER_MAX_LENGTH))
    invoice_number: Mapped[str] = mapped_column(String(INVOICE_NUMBER_MAX_LENGTH))
    issue_date: Mapped[date] = mapped_column(Date)
    currency: Mapped[str] = mapped_column(String(CURRENCY_CODE_LENGTH))
    subtotal: Mapped[Decimal] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    tax: Mapped[Decimal] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    total: Mapped[Decimal] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    owner: Mapped[User] = relationship(back_populates="invoices")


class Document(Base):
    __tablename__ = "documents"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    owner_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    filename: Mapped[str] = mapped_column(String(FILENAME_MAX_LENGTH))
    size_bytes: Mapped[int] = mapped_column(Integer)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    owner: Mapped[User] = relationship(back_populates="documents")


class Extraction(Base):
    """Fields read from a document by a model: an unverified draft, not an invoice."""

    __tablename__ = "extractions"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)
    document_id: Mapped[UUID] = mapped_column(
        ForeignKey("documents.id", ondelete="CASCADE"), unique=True, index=True
    )
    supplier: Mapped[str | None] = mapped_column(String(SUPPLIER_MAX_LENGTH))
    invoice_number: Mapped[str | None] = mapped_column(String(INVOICE_NUMBER_MAX_LENGTH))
    issue_date: Mapped[date | None] = mapped_column(Date)
    currency: Mapped[str | None] = mapped_column(String(CURRENCY_CODE_LENGTH))
    subtotal: Mapped[Decimal | None] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    tax: Mapped[Decimal | None] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    total: Mapped[Decimal | None] = mapped_column(Numeric(AMOUNT_MAX_DIGITS, AMOUNT_DECIMAL_PLACES))
    issues: Mapped[dict[str, str]] = mapped_column(JSON)
    model: Mapped[str] = mapped_column(String(MODEL_ID_MAX_LENGTH))
    input_tokens: Mapped[int] = mapped_column(Integer)
    output_tokens: Mapped[int] = mapped_column(Integer)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
