PDF_MEDIA_TYPE = "application/pdf"
PDF_HEADER = b"%PDF-"
PDF_END_MARKER = b"%%EOF"
# Writers may add a few bytes after the marker, so it is searched for near the end.
PDF_END_SEARCH_BYTES = 1024

MAX_DOCUMENT_BYTES = 10 * 1024 * 1024

UNSUPPORTED_MEDIA_TYPE_MESSAGE = "Only PDF documents are supported"
DOCUMENT_TOO_LARGE_MESSAGE = "Document must not be larger than 10 MB"
INVALID_PDF_MESSAGE = "File is not a complete PDF document"
