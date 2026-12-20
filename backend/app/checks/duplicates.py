import unicodedata

from app.checks.constants import (
    DUPLICATE_NUMBER_CODE,
    DUPLICATE_NUMBER_TEXT,
    SIMILAR_INVOICE_CODE,
    SIMILAR_INVOICE_TEXT,
    UNICODE_FORM,
)
from app.checks.schemas import DraftWarning
from app.invoices.models import Invoice
from app.invoices.schemas import InvoiceDraft


def normalize(value: str | None) -> str:
    """Ignores case, spaces, and punctuation, so that "INV-001" equals "inv 001"."""
    if value is None:
        return ""

    text = unicodedata.normalize(UNICODE_FORM, value).casefold()
    letters_and_digits = [character for character in text if character.isalnum()]
    return "".join(letters_and_digits)


def find_from_supplier(draft: InvoiceDraft, invoices: list[Invoice]) -> list[Invoice]:
    supplier = normalize(draft.supplier)
    if not supplier:
        return []

    return [invoice for invoice in invoices if normalize(invoice.supplier) == supplier]


def find_same_number(draft: InvoiceDraft, invoices: list[Invoice]) -> list[Invoice]:
    number = normalize(draft.invoice_number)
    if not number:
        return []

    return [invoice for invoice in invoices if normalize(invoice.invoice_number) == number]


def find_same_amount(draft: InvoiceDraft, invoices: list[Invoice]) -> list[Invoice]:
    # A missing value is unknown, so it never counts as equal.
    if draft.issue_date is None or draft.currency is None or draft.total is None:
        return []

    return [
        invoice
        for invoice in invoices
        if invoice.issue_date == draft.issue_date
        and invoice.currency == draft.currency
        and invoice.total == draft.total
    ]


def build_number_warning(draft: InvoiceDraft, invoices: list[Invoice]) -> DraftWarning:
    return DraftWarning(
        code=DUPLICATE_NUMBER_CODE,
        message=DUPLICATE_NUMBER_TEXT.format(invoice_number=draft.invoice_number),
        fields=["supplier", "invoice_number"],
        invoice_ids=[invoice.id for invoice in invoices],
    )


def build_similar_warning(draft: InvoiceDraft, invoices: list[Invoice]) -> DraftWarning:
    return DraftWarning(
        code=SIMILAR_INVOICE_CODE,
        message=SIMILAR_INVOICE_TEXT.format(
            issue_date=draft.issue_date, total=draft.total, currency=draft.currency
        ),
        fields=["supplier", "issue_date", "currency", "total"],
        invoice_ids=[invoice.id for invoice in invoices],
    )


def check_duplicates(draft: InvoiceDraft, invoices: list[Invoice]) -> list[DraftWarning]:
    from_supplier = find_from_supplier(draft, invoices)
    same_number = find_same_number(draft, from_supplier)
    same_amount = find_same_amount(draft, from_supplier)
    # An invoice is reported once, by the stronger rule.
    similar = [invoice for invoice in same_amount if invoice not in same_number]

    warnings = []
    if same_number:
        number_warning = build_number_warning(draft, same_number)
        warnings.append(number_warning)
    if similar:
        similar_warning = build_similar_warning(draft, similar)
        warnings.append(similar_warning)
    return warnings
