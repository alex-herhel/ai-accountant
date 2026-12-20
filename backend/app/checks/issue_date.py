from datetime import date, timedelta

from app.checks.constants import FUTURE_DATE_CODE, FUTURE_DATE_TEXT, FUTURE_DATE_TOLERANCE_DAYS
from app.checks.schemas import DraftWarning
from app.invoices.schemas import InvoiceDraft


def check_issue_date(draft: InvoiceDraft, today: date) -> list[DraftWarning]:
    if draft.issue_date is None:
        return []

    latest_allowed = today + timedelta(days=FUTURE_DATE_TOLERANCE_DAYS)
    if draft.issue_date <= latest_allowed:
        return []

    message = FUTURE_DATE_TEXT.format(issue_date=draft.issue_date)
    warning = DraftWarning(code=FUTURE_DATE_CODE, message=message, fields=["issue_date"])
    return [warning]
