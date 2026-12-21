import type {
  CategorySource,
  CategorySuggestion,
  ExpenseCategory,
  InvoiceField,
  IssueCode,
} from "./types";

export const DRAFT_FIELDS: { name: InvoiceField; label: string }[] = [
  { name: "supplier", label: "Supplier" },
  { name: "invoice_number", label: "Invoice number" },
  { name: "issue_date", label: "Issue date (YYYY-MM-DD)" },
  { name: "currency", label: "Currency" },
  { name: "subtotal", label: "Subtotal" },
  { name: "tax", label: "Tax" },
  { name: "total", label: "Total" },
];

export const CATEGORY_LABEL = "Expense category";

export const CATEGORY_OPTIONS: { value: ExpenseCategory; label: string }[] = [
  { value: "software", label: "Software" },
  { value: "cloud_hosting", label: "Cloud & hosting" },
  { value: "office_supplies", label: "Office supplies" },
  { value: "travel", label: "Travel" },
  { value: "shipping", label: "Shipping" },
  { value: "professional_services", label: "Professional services" },
  { value: "marketing", label: "Marketing" },
  { value: "utilities", label: "Utilities" },
  { value: "other", label: "Other" },
];

export const CATEGORY_SOURCE_TEXTS: Record<CategorySource, string> = {
  history: "Suggested from your earlier invoices of this supplier",
  rule: "Suggested by a keyword in the supplier name",
  model: "Suggested by the AI model",
  none: "No suggestion for this supplier",
};

// Used when the API sends no usable suggestion: nothing is preselected and the user chooses.
export const NO_CATEGORY_SUGGESTION: CategorySuggestion = {
  category: "other",
  confidence: 0,
  source: "none",
  needs_review: true,
};

export const CATEGORY_REVIEW_MESSAGE = "The suggestion is unsure. Choose the category yourself.";
export const PERCENT = 100;

export const ISSUE_MESSAGES: Record<IssueCode, string> = {
  missing: "The model found no value. Enter it from the PDF.",
  ambiguous: "The model was not sure about this value. Compare it with the PDF.",
  invalid: "The model's value had a wrong format and was left out. Enter it from the PDF.",
};

// The warning itself is shown once above the fields; a field only points to it.
export const FLAGGED_BY_CHECK_MESSAGE = "A check flagged this value. See the warnings.";
export const OPEN_INVOICE_LABEL = "Open the existing invoice";

export const EXTRACTION_LOADING_MESSAGE = "Loading the draft…";
export const EXTRACTION_LOAD_ERROR_MESSAGE = "Could not load the draft. Check the API connection.";
export const EXTRACTION_NOT_FOUND_MESSAGE =
  "There is no draft for this document. Extract its fields on the documents page.";

// 404: no such document of the user or no draft yet; 422: a malformed id, so no such document.
export const NOT_FOUND_STATUSES: readonly number[] = [404, 422];

export const CONFIRM_FAILED_MESSAGE = "Could not create the invoice. Check the API connection.";

// 409: the document has no draft or already gave an invoice; 422: a value the API does not accept.
export const CONFIRM_ERROR_MESSAGES: Record<number, string> = {
  409: "This document already has an invoice, or its fields were not extracted.",
  422: "Check the fields: all are required, including the category, the date is YYYY-MM-DD, the currency has three letters, amounts are plain numbers, and the total equals subtotal plus tax.",
};
