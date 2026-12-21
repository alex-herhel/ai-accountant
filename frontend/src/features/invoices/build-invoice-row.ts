import type { InvoiceRowData } from "@ai-accountant/invoice-row";
import { ROUTES } from "@/constants";
import { RECORDED_STATUS } from "./constants";
import { formatCategory } from "./format-category";
import { formatMoney } from "./format-money";
import type { Invoice } from "./types";

export function buildInvoiceRow(invoice: Invoice): InvoiceRowData {
  return {
    id: invoice.id,
    href: `${ROUTES.invoices}/${invoice.id}`,
    supplier: invoice.supplier,
    currency: invoice.currency,
    invoiceNumber: invoice.invoice_number,
    issueDate: invoice.issue_date,
    total: formatMoney(invoice.total, invoice.currency),
    category: formatCategory(invoice.category),
    status: RECORDED_STATUS,
  };
}
