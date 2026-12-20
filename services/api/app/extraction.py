"""Reads invoice fields from a PDF with Claude. The result is an unverified draft."""

import base64
import logging

import anthropic
from fastapi import HTTPException
from pydantic import ValidationError

from app.config import settings
from app.documents_constants import PDF_MEDIA_TYPE
from app.extraction_constants import (
    AMBIGUOUS_ISSUE,
    EXTRACTION_EFFORT,
    EXTRACTION_MAX_RETRIES,
    EXTRACTION_MAX_TOKENS,
    EXTRACTION_SYSTEM_PROMPT,
    EXTRACTION_TIMEOUT_SECONDS,
    EXTRACTION_USER_PROMPT,
    INVALID_ISSUE,
    MISSING_ISSUE,
    NOT_CONFIGURED_MESSAGE,
    REJECTED_MESSAGE,
    UNAVAILABLE_MESSAGE,
    UNUSABLE_RESULT_MESSAGE,
)
from app.schemas import ExtractionResult, InvoiceDraft, ModelInvoice

logger = logging.getLogger(__name__)


def create_client() -> anthropic.Anthropic:
    api_key = settings.anthropic_api_key.get_secret_value()
    if not api_key:
        raise HTTPException(status_code=503, detail=NOT_CONFIGURED_MESSAGE)
    return anthropic.Anthropic(
        api_key=api_key, timeout=EXTRACTION_TIMEOUT_SECONDS, max_retries=EXTRACTION_MAX_RETRIES
    )


def request_extraction(client: anthropic.Anthropic, pdf: bytes) -> anthropic.types.Message:
    try:
        return client.messages.create(
            model=settings.extraction_model,
            max_tokens=EXTRACTION_MAX_TOKENS,
            system=EXTRACTION_SYSTEM_PROMPT,
            output_config={
                "effort": EXTRACTION_EFFORT,
                "format": {"type": "json_schema", "schema": ModelInvoice.model_json_schema()},
            },
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "document",
                            "source": {
                                "type": "base64",
                                "media_type": PDF_MEDIA_TYPE,
                                "data": base64.b64encode(pdf).decode("ascii"),
                            },
                        },
                        {"type": "text", "text": EXTRACTION_USER_PROMPT},
                    ],
                }
            ],
        )
    except anthropic.APIConnectionError as exc:
        logger.warning("Extraction request failed: %s", type(exc).__name__)
        raise HTTPException(status_code=503, detail=UNAVAILABLE_MESSAGE) from exc
    except anthropic.APIStatusError as exc:
        logger.warning("Extraction request failed: status=%s request_id=%s", exc.status_code, exc.request_id)
        if exc.status_code == 429 or exc.status_code >= 500:
            raise HTTPException(status_code=503, detail=UNAVAILABLE_MESSAGE) from exc
        raise HTTPException(status_code=502, detail=REJECTED_MESSAGE) from exc


def validate_fields(model_invoice: ModelInvoice) -> tuple[InvoiceDraft, dict[str, str]]:
    """Keeps valid values, empties the others, and says why each empty field is empty."""
    values = model_invoice.model_dump(exclude={"ambiguous_fields"})
    issues = {name: MISSING_ISSUE for name, value in values.items() if value is None}

    # An ambiguous value must not look certain, even if the model returned one anyway.
    for name in model_invoice.ambiguous_fields:
        values[name] = None
        issues[name] = AMBIGUOUS_ISSUE

    try:
        return InvoiceDraft.model_validate(values), issues
    except ValidationError as exc:
        for error in exc.errors():
            name = str(error["loc"][0])
            values[name] = None
            issues[name] = INVALID_ISSUE
    return InvoiceDraft.model_validate(values), issues


def extract_invoice(pdf: bytes) -> ExtractionResult:
    message = request_extraction(create_client(), pdf)

    # A refusal or a response cut off at the token limit does not contain complete JSON.
    if message.stop_reason != "end_turn":
        logger.warning("Extraction stopped early: reason=%s", message.stop_reason)
        raise HTTPException(status_code=502, detail=UNUSABLE_RESULT_MESSAGE)

    text = "".join(block.text for block in message.content if block.type == "text")
    try:
        model_invoice = ModelInvoice.model_validate_json(text)
    except ValidationError as exc:
        logger.warning("Extraction returned an unexpected structure")
        raise HTTPException(status_code=502, detail=UNUSABLE_RESULT_MESSAGE) from exc

    draft, issues = validate_fields(model_invoice)
    return ExtractionResult(
        draft=draft,
        issues=issues,
        model=message.model,
        input_tokens=message.usage.input_tokens,
        output_tokens=message.usage.output_tokens,
    )
