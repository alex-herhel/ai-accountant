import re
from datetime import date
from decimal import Decimal
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.core.constants import (
    AMOUNT_DECIMAL_PLACES,
    AMOUNT_MAX_DIGITS,
    CURRENCY_CODE_LENGTH,
    INVOICE_NUMBER_MAX_LENGTH,
    SUPPLIER_MAX_LENGTH,
)
from app.invoices.constants import (
    CATEGORY_REQUIRED_MESSAGE,
    CURRENCY_CODE_PATTERN,
    INVALID_AMOUNT_MESSAGE,
    INVALID_CURRENCY_MESSAGE,
    INVALID_DATE_MESSAGE,
    ISO_DATE_PATTERN,
    PLAIN_AMOUNT_PATTERN,
    TOTAL_MISMATCH_MESSAGE,
)

Amount = Annotated[Decimal, Field(ge=0, max_digits=AMOUNT_MAX_DIGITS, decimal_places=AMOUNT_DECIMAL_PLACES)]
# The fixed list of expense categories; "other" is for anything that fits none of them.
ExpenseCategory = Literal[
    "software",
    "cloud_hosting",
    "office_supplies",
    "travel",
    "shipping",
    "professional_services",
    "marketing",
    "utilities",
    "other",
]
InvoiceField = Literal["supplier", "invoice_number", "issue_date", "currency", "subtotal", "tax", "total"]


class InvoiceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    document_id: UUID | None
    supplier: str
    invoice_number: str
    issue_date: date
    currency: str
    subtotal: Decimal
    tax: Decimal
    total: Decimal
    category: ExpenseCategory | None


class InvoiceCreate(BaseModel):
    supplier: str = Field(min_length=1, max_length=SUPPLIER_MAX_LENGTH)
    invoice_number: str = Field(min_length=1, max_length=INVOICE_NUMBER_MAX_LENGTH)
    issue_date: date
    currency: str = Field(min_length=CURRENCY_CODE_LENGTH, max_length=CURRENCY_CODE_LENGTH)
    subtotal: Amount
    tax: Amount
    total: Amount
    # Optional when an invoice is entered directly; a confirmed draft requires it.
    category: ExpenseCategory | None = None

    @field_validator("currency")
    @classmethod
    def uppercase_currency(cls, value: str) -> str:
        currency = value.upper()
        if not currency.isalpha():
            raise ValueError(INVALID_CURRENCY_MESSAGE)
        return currency

    @model_validator(mode="after")
    def amounts_match(self) -> "InvoiceCreate":
        if self.subtotal + self.tax != self.total:
            raise ValueError(TOTAL_MISMATCH_MESSAGE)
        return self


class ReviewedInvoice(InvoiceCreate):
    """A confirmed draft: the review page always sends the category the user accepted or chose."""

    @model_validator(mode="after")
    def require_category(self) -> "ReviewedInvoice":
        if self.category is None:
            raise ValueError(CATEGORY_REQUIRED_MESSAGE)
        return self


class InvoiceDraft(BaseModel):
    """Invoice fields that may be incomplete, with the same limits as InvoiceCreate."""

    model_config = ConfigDict(from_attributes=True, str_strip_whitespace=True)

    supplier: str | None = Field(min_length=1, max_length=SUPPLIER_MAX_LENGTH)
    invoice_number: str | None = Field(min_length=1, max_length=INVOICE_NUMBER_MAX_LENGTH)
    issue_date: date | None
    currency: str | None = Field(pattern=CURRENCY_CODE_PATTERN)
    subtotal: Amount | None
    tax: Amount | None
    total: Amount | None

    @field_validator("issue_date", mode="before")
    @classmethod
    def require_iso_date(cls, value: object) -> object:
        if isinstance(value, str) and not re.fullmatch(ISO_DATE_PATTERN, value, re.ASCII):
            raise ValueError(INVALID_DATE_MESSAGE)
        return value

    @field_validator("subtotal", "tax", "total", mode="before")
    @classmethod
    def require_plain_amount(cls, value: object) -> object:
        if isinstance(value, str) and not re.fullmatch(PLAIN_AMOUNT_PATTERN, value, re.ASCII):
            raise ValueError(INVALID_AMOUNT_MESSAGE)
        return value
