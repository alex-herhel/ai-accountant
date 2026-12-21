export type DocumentStatus = "uploaded" | "extracted" | "confirmed";

/** Metadata of an uploaded PDF, as the API returns it. */
export type InvoiceDocument = {
  id: string;
  filename: string;
  size_bytes: number;
  created_at: string;
  status: DocumentStatus;
  invoice_id: string | null;
};
