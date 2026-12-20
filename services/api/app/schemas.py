import re
from datetime import date, datetime
from decimal import Decimal
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from app.constants import (
    AMOUNT_DECIMAL_PLACES,
    AMOUNT_MAX_DIGITS,
    CURRENCY_CODE_LENGTH,
    INVOICE_NUMBER_MAX_LENGTH,
    SUPPLIER_MAX_LENGTH,
)
from app.extraction_constants import CURRENCY_CODE_PATTERN, ISO_DATE_PATTERN, PLAIN_AMOUNT_PATTERN
from app.schemas_constants import (
    INVALID_CURRENCY_MESSAGE,
    LOGIN_PASSWORD_MAX_LENGTH,
    TOKEN_TYPE,
    TOTAL_MISMATCH_MESSAGE,
)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=LOGIN_PASSWORD_MAX_LENGTH)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = TOKEN_TYPE


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: EmailStr


class InvoiceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    supplier: str
    invoice_number: str
    issue_date: date
    currency: str
    subtotal: Decimal
    tax: Decimal
    total: Decimal


class InvoiceCreate(BaseModel):
    supplier: str = Field(min_length=1, max_length=SUPPLIER_MAX_LENGTH)
    invoice_number: str = Field(min_length=1, max_length=INVOICE_NUMBER_MAX_LENGTH)
    issue_date: date
    currency: str = Field(min_length=CURRENCY_CODE_LENGTH, max_length=CURRENCY_CODE_LENGTH)
    subtotal: Decimal = Field(ge=0, max_digits=AMOUNT_MAX_DIGITS, decimal_places=AMOUNT_DECIMAL_PLACES)
    tax: Decimal = Field(ge=0, max_digits=AMOUNT_MAX_DIGITS, decimal_places=AMOUNT_DECIMAL_PLACES)
    total: Decimal = Field(ge=0, max_digits=AMOUNT_MAX_DIGITS, decimal_places=AMOUNT_DECIMAL_PLACES)

    @field_validator("currency")
    @classmethod
    def uppercase_currency(cls, value: str) -> str:
        value = value.upper()
        if not value.isalpha():
            raise ValueError(INVALID_CURRENCY_MESSAGE)
        return value

    @model_validator(mode="after")
    def amounts_match(self) -> "InvoiceCreate":
        if self.subtotal + self.tax != self.total:
            raise ValueError(TOTAL_MISMATCH_MESSAGE)
        return self


class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    filename: str
    size_bytes: int
    created_at: datetime


InvoiceField = Literal["supplier", "invoice_number", "issue_date", "currency", "subtotal", "tax", "total"]


class ModelInvoice(BaseModel):
    """What the model is asked to return. Plain strings: the API decides what is valid."""

    model_config = ConfigDict(extra="forbid")

    supplier: str | None
    invoice_number: str | None
    issue_date: str | None
    currency: str | None
    subtotal: str | None
    tax: str | None
    total: str | None
    ambiguous_fields: list[InvoiceField]


DraftAmount = Annotated[
    Decimal, Field(ge=0, max_digits=AMOUNT_MAX_DIGITS, decimal_places=AMOUNT_DECIMAL_PLACES)
]


class InvoiceDraft(BaseModel):
    """Invoice fields that may be incomplete, with the same limits as InvoiceCreate."""

    model_config = ConfigDict(from_attributes=True, str_strip_whitespace=True)

    supplier: str | None = Field(min_length=1, max_length=SUPPLIER_MAX_LENGTH)
    invoice_number: str | None = Field(min_length=1, max_length=INVOICE_NUMBER_MAX_LENGTH)
    issue_date: date | None
    currency: str | None = Field(pattern=CURRENCY_CODE_PATTERN)
    subtotal: DraftAmount | None
    tax: DraftAmount | None
    total: DraftAmount | None

    @field_validator("issue_date", mode="before")
    @classmethod
    def require_iso_date(cls, value: object) -> object:
        if isinstance(value, str) and not re.fullmatch(ISO_DATE_PATTERN, value, re.ASCII):
            raise ValueError("date must be YYYY-MM-DD")
        return value

    @field_validator("subtotal", "tax", "total", mode="before")
    @classmethod
    def require_plain_amount(cls, value: object) -> object:
        if isinstance(value, str) and not re.fullmatch(PLAIN_AMOUNT_PATTERN, value, re.ASCII):
            raise ValueError("amount must be a plain decimal number")
        return value


class ExtractionResult(BaseModel):
    draft: InvoiceDraft
    issues: dict[str, str]
    model: str
    input_tokens: int
    output_tokens: int


class DraftWarning(BaseModel):
    """A reason to look closer. It does not block or change anything."""

    code: str
    message: str
    fields: list[InvoiceField]
    invoice_ids: list[UUID] = []


class ExtractionResponse(InvoiceDraft):
    document_id: UUID
    issues: dict[str, str]
    warnings: list[DraftWarning]
    model: str
    created_at: datetime
