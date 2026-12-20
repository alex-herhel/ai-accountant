import type { Invoice } from "./types";

/** Finds invoices by a part of the supplier or the invoice number. */
export function filterInvoices(invoices: Invoice[], query: string) {
  const searchedText = query.trim().toLowerCase();

  return invoices.filter((invoice) => {
    const invoiceText = `${invoice.supplier} ${invoice.invoice_number}`.toLowerCase();
    return invoiceText.includes(searchedText);
  });
}
