import type { InvoiceRowData } from "@ai-accountant/invoice-row";

export type InvoiceTableProps = {
  invoices: InvoiceRowData[];
  emptyMessage?: string;
};
