import type { InvoiceRowData } from "./types";

export const REQUIRED_FIELDS: (keyof InvoiceRowData)[] = [
  "id",
  "href",
  "supplier",
  "currency",
  "invoiceNumber",
  "issueDate",
  "total",
  "category",
  "status",
];
