from uuid import UUID

from pydantic import BaseModel

from app.invoices.schemas import InvoiceField


class DraftWarning(BaseModel):
    """A reason to look closer. It does not block or change anything."""

    code: str
    message: str
    fields: list[InvoiceField]
    invoice_ids: list[UUID] = []
