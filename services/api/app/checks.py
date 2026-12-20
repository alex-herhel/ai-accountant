"""Deterministic checks of an invoice draft. They explain what to look at and never change data."""

import unicodedata
from collections.abc import Sequence
from datetime import date, timedelta

from app.checks_constants import (
    DUPLICATE_NUMBER_CODE,
    DUPLICATE_NUMBER_TEXT,
    FUTURE_DATE_CODE,
    FUTURE_DATE_TEXT,
    FUTURE_DATE_TOLERANCE_DAYS,
    SIMILAR_INVOICE_CODE,
    SIMILAR_INVOICE_TEXT,
    TOTAL_MISMATCH_CODE,
    TOTAL_MISMATCH_TEXT,
)
from app.models import Invoice
from app.schemas import DraftWarning, InvoiceDraft


def normalize(value: str | None) -> str:
    """Ignores case, spaces, and punctuation, so that "INV-001" equals "inv 001"."""
    text = unicodedata.normalize("NFKC", value or "").casefold()
    return "".join(character for character in text if character.isalnum())


def check_total(draft: InvoiceDraft) -> list[DraftWarning]:
    if draft.subtotal is None or draft.tax is None or draft.total is None:
        return []

    expected = draft.subtotal + draft.tax
    if expected == draft.total:
        return []

    return [
        DraftWarning(
            code=TOTAL_MISMATCH_CODE,
            message=TOTAL_MISMATCH_TEXT.format(
                subtotal=draft.subtotal, tax=draft.tax, expected=expected, total=draft.total
            ),
            fields=["subtotal", "tax", "total"],
        )
    ]


def check_issue_date(draft: InvoiceDraft, today: date) -> list[DraftWarning]:
    if draft.issue_date is None or draft.issue_date <= today + timedelta(days=FUTURE_DATE_TOLERANCE_DAYS):
        return []

    return [
        DraftWarning(
            code=FUTURE_DATE_CODE,
            message=FUTURE_DATE_TEXT.format(issue_date=draft.issue_date),
            fields=["issue_date"],
        )
    ]


def check_duplicates(draft: InvoiceDraft, invoices: Sequence[Invoice]) -> list[DraftWarning]:
    supplier = normalize(draft.supplier)
    if not supplier:
        return []

    from_supplier = [invoice for invoice in invoices if normalize(invoice.supplier) == supplier]

    number = normalize(draft.invoice_number)
    same_number = [invoice for invoice in from_supplier if number and normalize(invoice.invoice_number) == number]

    # A missing value is unknown, so it never counts as equal.
    comparable = None not in (draft.issue_date, draft.currency, draft.total)
    similar = [
        invoice
        for invoice in from_supplier
        if comparable
        and invoice not in same_number
        and (invoice.issue_date, invoice.currency, invoice.total) == (draft.issue_date, draft.currency, draft.total)
    ]

    warnings = []
    if same_number:
        warnings.append(
            DraftWarning(
                code=DUPLICATE_NUMBER_CODE,
                message=DUPLICATE_NUMBER_TEXT.format(invoice_number=draft.invoice_number),
                fields=["supplier", "invoice_number"],
                invoice_ids=[invoice.id for invoice in same_number],
            )
        )
    if similar:
        warnings.append(
            DraftWarning(
                code=SIMILAR_INVOICE_CODE,
                message=SIMILAR_INVOICE_TEXT.format(
                    issue_date=draft.issue_date, total=draft.total, currency=draft.currency
                ),
                fields=["supplier", "issue_date", "currency", "total"],
                invoice_ids=[invoice.id for invoice in similar],
            )
        )
    return warnings


def check_draft(draft: InvoiceDraft, invoices: Sequence[Invoice], today: date) -> list[DraftWarning]:
    return [*check_total(draft), *check_issue_date(draft, today), *check_duplicates(draft, invoices)]
