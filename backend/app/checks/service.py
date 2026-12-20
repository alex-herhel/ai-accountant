"""Deterministic checks of an invoice draft. They explain what to look at and never change data."""

from datetime import date

from app.checks.duplicates import check_duplicates
from app.checks.issue_date import check_issue_date
from app.checks.schemas import DraftWarning
from app.checks.total import check_total
from app.invoices.models import Invoice
from app.invoices.schemas import InvoiceDraft


def check_draft(draft: InvoiceDraft, invoices: list[Invoice], today: date) -> list[DraftWarning]:
    total_warnings = check_total(draft)
    date_warnings = check_issue_date(draft, today)
    duplicate_warnings = check_duplicates(draft, invoices)
    return total_warnings + date_warnings + duplicate_warnings
