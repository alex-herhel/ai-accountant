export type InvoiceField =
  "supplier" | "invoice_number" | "issue_date" | "currency" | "subtotal" | "tax" | "total";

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
  model: string;
  created_at: string;
};

export type DraftValues = Record<InvoiceField, string>;
