ISO_DATE_PATTERN = r"\d{4}-\d{2}-\d{2}"
PLAIN_AMOUNT_PATTERN = r"\d+(\.\d+)?"
CURRENCY_CODE_PATTERN = r"^[A-Z]{3}$"

INVALID_CURRENCY_MESSAGE = "currency must contain three letters"
CATEGORY_REQUIRED_MESSAGE = "category is required to confirm a draft"
TOTAL_MISMATCH_MESSAGE = "total must equal subtotal plus tax"
INVALID_DATE_MESSAGE = "date must be YYYY-MM-DD"
INVALID_AMOUNT_MESSAGE = "amount must be a plain decimal number"

DRAFT_REQUIRED_MESSAGE = "Extract the document fields before confirming the invoice"
ALREADY_CONFIRMED_MESSAGE = "An invoice was already created from this document"
INVOICE_NOT_FOUND_MESSAGE = "Invoice not found"
