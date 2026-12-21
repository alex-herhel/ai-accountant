"""Turns the model's untrusted answer into a draft."""

import logging

from anthropic.types import Message
from fastapi import HTTPException, status
from pydantic import ValidationError

from app.extraction.constants import (
    AMBIGUOUS_ISSUE,
    COMPLETE_STOP_REASON,
    CONFIDENCE_PRECISION,
    INVALID_ISSUE,
    MIN_CONFIDENCE,
    MODEL_MAX_CONFIDENCE,
    MISSING_ISSUE,
    UNUSABLE_RESULT_MESSAGE,
)
from app.extraction.schemas import ModelInvoice, ValidatedDraft
from app.invoices.schemas import ExpenseCategory, InvoiceDraft

logger = logging.getLogger(__name__)


def parse_answer(message: Message) -> ModelInvoice:
    if message.stop_reason != COMPLETE_STOP_REASON:
        logger.warning("Extraction stopped early: reason=%s", message.stop_reason)
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, UNUSABLE_RESULT_MESSAGE)

    texts = [block.text for block in message.content if block.type == "text"]
    answer = "".join(texts)
    try:
        return ModelInvoice.model_validate_json(answer)
    except ValidationError as error:
        logger.warning("Extraction returned an unexpected structure")
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, UNUSABLE_RESULT_MESSAGE) from error


def find_invalid_fields(values: dict[str, str | None]) -> list[str]:
    try:
        InvoiceDraft.model_validate(values)
    except ValidationError as error:
        return [str(details["loc"][0]) for details in error.errors()]
    return []


def validate_category(model_invoice: ModelInvoice) -> tuple[ExpenseCategory | None, float | None]:
    """Keeps a category only with a confidence from 0 to 1, capped and rounded for storage."""
    category = model_invoice.category
    confidence = model_invoice.category_confidence
    if category is None or confidence is None or not MIN_CONFIDENCE <= confidence <= 1:
        return None, None

    capped = min(confidence, MODEL_MAX_CONFIDENCE)
    return category, round(capped, CONFIDENCE_PRECISION)


def validate_fields(model_invoice: ModelInvoice) -> ValidatedDraft:
    """Keeps valid values, empties the others, and says why each empty field is empty."""
    not_invoice_fields = {"ambiguous_fields", "category", "category_confidence"}
    values = model_invoice.model_dump(exclude=not_invoice_fields)
    issues = {name: MISSING_ISSUE for name, value in values.items() if value is None}

    # An ambiguous value must not look certain, even if the model returned one anyway.
    for name in model_invoice.ambiguous_fields:
        values[name] = None
        issues[name] = AMBIGUOUS_ISSUE

    for name in find_invalid_fields(values):
        values[name] = None
        issues[name] = INVALID_ISSUE

    draft = InvoiceDraft.model_validate(values)
    category, category_confidence = validate_category(model_invoice)
    return ValidatedDraft(
        draft=draft, issues=issues, category=category, category_confidence=category_confidence
    )
