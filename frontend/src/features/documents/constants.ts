import type { DocumentStatus } from "./types";

export const DOCUMENTS_LOADING_MESSAGE = "Loading documents…";
export const DOCUMENTS_LOAD_ERROR_MESSAGE = "Could not load documents. Check the API connection.";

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
export const SIZE_UNITS = { bytes: "B", kilobytes: "KB", megabytes: "MB" };
