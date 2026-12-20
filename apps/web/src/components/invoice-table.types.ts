import type { Invoice } from "@/types";

export type InvoiceTableProps = {
  invoices: Invoice[];
  emptyMessage?: string;
};

export type InvoiceRowProps = {
  invoice: Invoice;
};
