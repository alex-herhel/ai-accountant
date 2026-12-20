API_TITLE = "AI Accountant API"
API_VERSION = "0.1.0"

INVALID_CREDENTIALS_MESSAGE = "Invalid email or password"
NOT_AUTHENTICATED_MESSAGE = "Not authenticated"
INVALID_TOKEN_MESSAGE = "Invalid or expired token"
DOCUMENT_NOT_FOUND_MESSAGE = "Document not found"

# A plain name ending in .pdf: no path separators or control characters.
PDF_FILENAME_PATTERN = r"^[^/\\\x00-\x1f\x7f]+\.[pP][dD][fF]$"

# The upload endpoint reads the raw body, so its format is described for the API docs by hand.
PDF_UPLOAD_OPENAPI = {
    "requestBody": {
        "required": True,
        "content": {"application/pdf": {"schema": {"type": "string", "format": "binary"}}},
    }
}
