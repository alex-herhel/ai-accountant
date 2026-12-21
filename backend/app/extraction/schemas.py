from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.categories.schemas import CategorySuggestion
from app.checks.schemas import DraftWarning
from app.invoices.schemas import ExpenseCategory, InvoiceDraft, InvoiceField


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
    category: ExpenseCategory | None
    # No range in the schema: the API checks it, see field_validation.
    category_confidence: float | None


class ValidatedDraft(BaseModel):
    draft: InvoiceDraft
    issues: dict[str, str]
    category: ExpenseCategory | None
    category_confidence: float | None


class ExtractionResponse(InvoiceDraft):
    document_id: UUID
    issues: dict[str, str]
    warnings: list[DraftWarning]
    category_suggestion: CategorySuggestion
    model: str
    created_at: datetime
