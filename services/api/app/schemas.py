from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from app.constants import (
    AMOUNT_DECIMAL_PLACES,
    AMOUNT_MAX_DIGITS,
    CURRENCY_CODE_LENGTH,
    INVOICE_NUMBER_MAX_LENGTH,
    SUPPLIER_MAX_LENGTH,
)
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
