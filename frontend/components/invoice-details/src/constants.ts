import type { InvoiceDetailsData } from "./types";

export const EYEBROW = "Invoice details";
export const INFORMATION_TITLE = "Invoice information";
export const AMOUNTS_TITLE = "Amount breakdown";

export const LABELS = {
  supplier: "Supplier",
  invoiceNumber: "Invoice number",
  issueDate: "Issue date",
  currency: "Currency",
  category: "Category",
  subtotal: "Subtotal",
  tax: "Tax",
  total: "Total",
};

export const REQUIRED_FIELDS: (keyof InvoiceDetailsData)[] = [
  "supplier",
  "invoiceNumber",
  "issueDate",
  "currency",
  "category",
  "subtotal",
  "tax",
  "total",
  "status",
];
