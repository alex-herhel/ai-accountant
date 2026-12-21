import type { DocumentStatus } from "./types";

export const DOCUMENTS_LOADING_MESSAGE = "Loading documents…";
export const DOCUMENTS_LOAD_ERROR_MESSAGE = "Could not load documents. Check the API connection.";

export const PDF_MEDIA_TYPE = "application/pdf";

export const UPLOAD_FAILED_MESSAGE = "Could not upload the document. Check the API connection.";
const NOT_A_PDF_MESSAGE = "Choose a complete PDF file with a .pdf name.";
export const TOO_LARGE_MESSAGE = "The file is too large. Choose a PDF of up to 10 MB.";

// The API answers 415 to a wrong type, 413 to a too large file and 422 to a damaged PDF or name.
export const UPLOAD_ERROR_MESSAGES: Record<number, string> = {
  413: TOO_LARGE_MESSAGE,
  415: NOT_A_PDF_MESSAGE,
  422: NOT_A_PDF_MESSAGE,
};

export const EXTRACTION_FAILED_MESSAGE = "Could not extract the fields. Check the API connection.";

// 503: the AI service is down or has no API key; 502: it gave no usable answer for this file.
export const EXTRACTION_ERROR_MESSAGES: Record<number, string> = {
  502: "The AI service could not read this document. See the API log for details.",
  503: "The AI service is not available. Try again later.",
};

export const UPLOADED_STATUS = "uploaded";
export const EXTRACTED_STATUS = "extracted";

export const STATUS_LABELS: Record<DocumentStatus, string> = {
  uploaded: "Uploaded",
  extracted: "Extracted",
  confirmed: "Confirmed",
};

// The Canadian English format writes dates as YYYY-MM-DD, like the invoice dates.
export const DATE_LOCALE = "en-CA";
export const SIZE_LOCALE = "en-US";

export const BYTES_PER_KILOBYTE = 1024;
export const BYTES_PER_MEGABYTE = BYTES_PER_KILOBYTE * BYTES_PER_KILOBYTE;

// The same limit as in the API. It is checked before sending too, because the Next.js proxy
// passes on only the first 10 MB of a body, and the API would then wait for the rest in vain.
export const MAX_DOCUMENT_BYTES = 10 * BYTES_PER_MEGABYTE;
export const SIZE_UNITS = { bytes: "B", kilobytes: "KB", megabytes: "MB" };
