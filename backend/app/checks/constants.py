TOTAL_MISMATCH_CODE = "total_mismatch"
FUTURE_DATE_CODE = "future_issue_date"
DUPLICATE_NUMBER_CODE = "duplicate_number"
SIMILAR_INVOICE_CODE = "similar_invoice"

TOTAL_MISMATCH_TEXT = "Subtotal {subtotal} plus tax {tax} is {expected}, but the total is {total}."
FUTURE_DATE_TEXT = "The issue date {issue_date} is in the future."
DUPLICATE_NUMBER_TEXT = "An invoice with number {invoice_number} from this supplier already exists."
SIMILAR_INVOICE_TEXT = (
    "An invoice from this supplier with the same date {issue_date} and total {total} {currency} already exists."
)

# An invoice issued today in a timezone ahead of UTC may carry tomorrow's UTC date.
FUTURE_DATE_TOLERANCE_DAYS = 1

# Treats different Unicode forms of the same character as equal.
UNICODE_FORM = "NFKC"
