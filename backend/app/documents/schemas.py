from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict

DocumentStatus = Literal["uploaded", "extracted", "confirmed"]


class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    filename: str
    size_bytes: int
    created_at: datetime
    # A just uploaded document has neither a draft nor an invoice.
    status: DocumentStatus = "uploaded"
    invoice_id: UUID | None = None
