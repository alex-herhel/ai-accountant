from typing import Literal

from pydantic import BaseModel

from app.invoices.schemas import ExpenseCategory

CategorySource = Literal["history", "rule", "model", "none"]


class CategorySuggestion(BaseModel):
    """A proposed category. The user confirms or changes it; it never sets one by itself."""

    category: ExpenseCategory
    confidence: float
    source: CategorySource
    needs_review: bool
