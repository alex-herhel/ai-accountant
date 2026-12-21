FILENAME_MAX_LENGTH = 255
# A plain name ending in .pdf: no path separators or control characters.
PDF_FILENAME_PATTERN = r"^[^/\\\x00-\x1f\x7f]+\.[pP][dD][fF]$"

PDF_MEDIA_TYPE = "application/pdf"
PDF_FILE_NAME = "{document_id}.pdf"
PDF_HEADER = b"%PDF-"
PDF_END_MARKER = b"%%EOF"
# Writers may add a few bytes after the marker, so it is searched for near the end.
PDF_END_SEARCH_BYTES = 1024

MAX_DOCUMENT_BYTES = 10 * 1024 * 1024
# Only the user who runs the API may open the folder.
STORAGE_DIR_MODE = 0o700

DOWNLOAD_HEADERS = {"X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store"}

# The upload endpoint reads the raw body, so its format is described for the API docs by hand.
PDF_UPLOAD_OPENAPI = {
    "requestBody": {
        "required": True,
        "content": {PDF_MEDIA_TYPE: {"schema": {"type": "string", "format": "binary"}}},
    }
}

UNSUPPORTED_MEDIA_TYPE_MESSAGE = "Only PDF documents are supported"
DOCUMENT_TOO_LARGE_MESSAGE = "Document must not be larger than 10 MB"
INVALID_PDF_MESSAGE = "File is not a complete PDF document"
DOCUMENT_NOT_FOUND_MESSAGE = "Document not found"

# Where a document is on its way to an invoice.
UPLOADED_STATUS = "uploaded"
EXTRACTED_STATUS = "extracted"
CONFIRMED_STATUS = "confirmed"
