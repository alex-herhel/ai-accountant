import type { DocumentRowData } from "@ai-accountant/document-row";
import { ROUTES } from "@/constants";
import { DATE_LOCALE, EXTRACTED_STATUS, STATUS_LABELS, UPLOADED_STATUS } from "./constants";
import { formatFileSize } from "./format-file-size";
import type { InvoiceDocument } from "./types";

function formatUploadDate(createdAt: string) {
  const formatter = new Intl.DateTimeFormat(DATE_LOCALE);
  const date = new Date(createdAt);
  return formatter.format(date);
}

function buildDocumentRow(document: InvoiceDocument): DocumentRowData {
  return {
    id: document.id,
    filename: document.filename,
    size: formatFileSize(document.size_bytes),
    uploadedAt: formatUploadDate(document.created_at),
    status: STATUS_LABELS[document.status],
  };
}

/**
 * `invoiceHref` is set once the document gave an invoice;
 * `canExtract` is true while the fields were not read yet;
 * `reviewHref` is set while the draft waits for review.
 */
export function buildDocumentItem(document: InvoiceDocument) {
  const row = buildDocumentRow(document);
  const invoiceHref = document.invoice_id && `${ROUTES.invoices}/${document.invoice_id}`;

  const canExtract = document.status === UPLOADED_STATUS;
  const isExtracted = document.status === EXTRACTED_STATUS;
  const reviewHref = isExtracted ? ROUTES.documentReview(document.id) : null;

  return { row, invoiceHref, canExtract, reviewHref };
}
