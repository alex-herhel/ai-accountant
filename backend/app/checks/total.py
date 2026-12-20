from app.checks.constants import TOTAL_MISMATCH_CODE, TOTAL_MISMATCH_TEXT
from app.checks.schemas import DraftWarning
from app.invoices.schemas import InvoiceDraft


def check_total(draft: InvoiceDraft) -> list[DraftWarning]:
    if draft.subtotal is None or draft.tax is None or draft.total is None:
        return []

    expected = draft.subtotal + draft.tax
    if expected == draft.total:
        return []

    message = TOTAL_MISMATCH_TEXT.format(
        subtotal=draft.subtotal, tax=draft.tax, expected=expected, total=draft.total
    )
    warning = DraftWarning(code=TOTAL_MISMATCH_CODE, message=message, fields=["subtotal", "tax", "total"])
    return [warning]
