export type InvoiceField =
  "supplier" | "invoice_number" | "issue_date" | "currency" | "subtotal" | "tax" | "total";

export type ExpenseCategory =
  | "software"
  | "cloud_hosting"
  | "office_supplies"
  | "travel"
  | "shipping"
  | "professional_services"
  | "marketing"
  | "utilities"
  | "other";

export type CategorySource = "history" | "rule" | "model" | "none";

/** A proposed category; below the API's threshold `needs_review` asks the user to choose. */
export type CategorySuggestion = {
  category: ExpenseCategory;
  confidence: number;
  source: CategorySource;
  needs_review: boolean;
};

export type IssueCode = "missing" | "ambiguous" | "invalid";

/** A reason to look closer, found by a deterministic check. */
export type DraftWarning = {
  code: string;
  message: string;
  fields: InvoiceField[];
  invoice_ids: string[];
};

/** The unverified draft, as the API returns it; a field is null when no usable value was read. */
export type Extraction = Record<InvoiceField, string | null> & {
  document_id: string;
  issues: Partial<Record<InvoiceField, IssueCode>>;
  warnings: DraftWarning[];
  // Missing from an API older than category suggestions.
  category_suggestion?: CategorySuggestion | null;
  model: string;
  created_at: string;
};

/** What the review form sends: the invoice fields and the category, empty until chosen. */
export type DraftValues = Record<InvoiceField | "category", string>;
