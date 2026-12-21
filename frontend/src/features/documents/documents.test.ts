import { expect, test } from "vitest";
import { buildDocumentItem } from "./build-document-item";
import { formatFileSize } from "./format-file-size";
import type { InvoiceDocument } from "./types";

const DOCUMENT: InvoiceDocument = {
  id: "1",
  filename: "synthetic-invoice.pdf",
  size_bytes: 24576,
  created_at: "2026-12-21T12:00:00Z",
  status: "uploaded",
  invoice_id: null,
};

test("builds a table row", () => {
  const { row } = buildDocumentItem(DOCUMENT);
  expect(row).toEqual({
    id: "1",
    filename: "synthetic-invoice.pdf",
    size: "24 KB",
    uploadedAt: "2026-12-21",
    status: "Uploaded",
  });
});

test("links a confirmed document to its invoice", () => {
  const confirmed = { ...DOCUMENT, status: "confirmed" as const, invoice_id: "7" };

  const { row, invoiceHref } = buildDocumentItem(confirmed);
  expect(row.status).toBe("Confirmed");
  expect(invoiceHref).toBe("/invoices/7");
});

test("gives no invoice link before the document is confirmed", () => {
  const { invoiceHref } = buildDocumentItem(DOCUMENT);
  expect(invoiceHref).toBeNull();
});

test("offers extraction only for an uploaded document", () => {
  const extracted = { ...DOCUMENT, status: "extracted" as const };

  expect(buildDocumentItem(DOCUMENT).canExtract).toBe(true);
  expect(buildDocumentItem(extracted).canExtract).toBe(false);
});

test("links only an extracted document to its review", () => {
  const extracted = { ...DOCUMENT, status: "extracted" as const };

  expect(buildDocumentItem(extracted).reviewHref).toBe("/documents/1/review");
  expect(buildDocumentItem(DOCUMENT).reviewHref).toBeNull();
});

test.each([
  [512, "512 B"],
  [1536, "1.5 KB"],
  [5242880, "5 MB"],
])("formats %i bytes as %s", (bytes, expected) => {
  expect(formatFileSize(bytes)).toBe(expected);
});
