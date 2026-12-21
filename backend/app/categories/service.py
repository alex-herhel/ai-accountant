from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.categories.constants import (
    FALLBACK_CATEGORY,
    HISTORY_CONFIDENCE,
    HISTORY_SOURCE,
    KEYWORD_RULES,
    MODEL_SOURCE,
    NO_SOURCE,
    NO_SUGGESTION_CONFIDENCE,
    REVIEW_THRESHOLD,
    RULE_CONFIDENCE,
    RULE_SOURCE,
)
from app.categories.schemas import CategorySource, CategorySuggestion
from app.checks.duplicates import normalize
from app.extraction.models import Extraction
from app.invoices.models import Invoice


def build_suggestion(category: str, confidence: float, source: CategorySource) -> CategorySuggestion:
    needs_review = confidence < REVIEW_THRESHOLD
    return CategorySuggestion.model_validate(
        {"category": category, "confidence": confidence, "source": source, "needs_review": needs_review}
    )


def find_supplier_category(supplier: str, owner_id: UUID, db: Session) -> str | None:
    """The category of the newest categorized invoice of the same supplier, so a correction is kept."""
    newest_first = Invoice.created_at.desc()
    is_categorized = Invoice.category.is_not(None)
    query = select(Invoice).where(Invoice.owner_id == owner_id, is_categorized).order_by(newest_first)
    invoices = db.scalars(query)
    same_supplier = (invoice for invoice in invoices if normalize(invoice.supplier) == supplier)
    invoice = next(same_supplier, None)
    return invoice.category if invoice else None


def find_rule_category(supplier: str) -> str | None:
    return next((category for keyword, category in KEYWORD_RULES if keyword in supplier), None)


def suggest_from_model(draft: Extraction) -> CategorySuggestion:
    if draft.category is None or draft.category_confidence is None:
        return build_suggestion(FALLBACK_CATEGORY, NO_SUGGESTION_CONFIDENCE, NO_SOURCE)

    confidence = float(draft.category_confidence)
    return build_suggestion(draft.category, confidence, MODEL_SOURCE)


def suggest_category(draft: Extraction, owner_id: UUID, db: Session) -> CategorySuggestion:
    """The user's history first, then keyword rules: both are deterministic; the model comes last."""
    normalized = normalize(draft.supplier)
    if not normalized:
        return suggest_from_model(draft)

    history_category = find_supplier_category(normalized, owner_id, db)
    if history_category:
        return build_suggestion(history_category, HISTORY_CONFIDENCE, HISTORY_SOURCE)

    rule_category = find_rule_category(normalized)
    if rule_category:
        return build_suggestion(rule_category, RULE_CONFIDENCE, RULE_SOURCE)

    return suggest_from_model(draft)
