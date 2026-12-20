"""Sends a PDF to Claude and returns the raw answer."""

import base64
import logging

import anthropic
from anthropic.types import Message, MessageParam, OutputConfigParam
from fastapi import HTTPException, status

from app.core.config import settings
from app.documents.constants import PDF_MEDIA_TYPE
from app.extraction.constants import (
    EXTRACTION_EFFORT,
    EXTRACTION_MAX_RETRIES,
    EXTRACTION_MAX_TOKENS,
    EXTRACTION_TIMEOUT_SECONDS,
    NOT_CONFIGURED_MESSAGE,
    REJECTED_MESSAGE,
    UNAVAILABLE_MESSAGE,
)
from app.extraction.prompts import EXTRACTION_SYSTEM_PROMPT, EXTRACTION_USER_PROMPT
from app.extraction.schemas import ModelInvoice

logger = logging.getLogger(__name__)


def create_client() -> anthropic.Anthropic:
    api_key = settings.anthropic_api_key.get_secret_value()
    if not api_key:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, NOT_CONFIGURED_MESSAGE)

    return anthropic.Anthropic(
        api_key=api_key, timeout=EXTRACTION_TIMEOUT_SECONDS, max_retries=EXTRACTION_MAX_RETRIES
    )


def build_message(pdf: bytes) -> MessageParam:
    encoded_pdf = base64.b64encode(pdf).decode("ascii")
    return {
        "role": "user",
        "content": [
            {
                "type": "document",
                "source": {"type": "base64", "media_type": PDF_MEDIA_TYPE, "data": encoded_pdf},
            },
            {"type": "text", "text": EXTRACTION_USER_PROMPT},
        ],
    }


def build_output_config() -> OutputConfigParam:
    schema = ModelInvoice.model_json_schema()
    return {"effort": EXTRACTION_EFFORT, "format": {"type": "json_schema", "schema": schema}}


def build_status_error(error: anthropic.APIStatusError) -> HTTPException:
    logger.warning("Extraction request failed: status=%s request_id=%s", error.status_code, error.request_id)

    is_rate_limited = error.status_code == status.HTTP_429_TOO_MANY_REQUESTS
    is_server_error = error.status_code >= status.HTTP_500_INTERNAL_SERVER_ERROR
    if is_rate_limited or is_server_error:
        return HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, UNAVAILABLE_MESSAGE)

    return HTTPException(status.HTTP_502_BAD_GATEWAY, REJECTED_MESSAGE)


def request_extraction(pdf: bytes) -> Message:
    client = create_client()
    message = build_message(pdf)
    output_config = build_output_config()

    try:
        return client.messages.create(
            model=settings.extraction_model,
            max_tokens=EXTRACTION_MAX_TOKENS,
            system=EXTRACTION_SYSTEM_PROMPT,
            output_config=output_config,
            messages=[message],
        )
    except anthropic.APIConnectionError as error:
        logger.warning("Extraction request failed: no connection or timeout")
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, UNAVAILABLE_MESSAGE) from error
    except anthropic.APIStatusError as error:
        status_error = build_status_error(error)
        raise status_error from error
