import type { InvoiceDetailsData } from "@ai-accountant/invoice-details";
import { RECORDED_STATUS } from "./constants";
import { formatCategory } from "./format-category";
import { formatMoney } from "./format-money";
import type { Invoice } from "./types";

export function buildInvoiceDetails(invoice: Invoice): InvoiceDetailsData {
  return {
    supplier: invoice.supplier,
    invoiceNumber: invoice.invoice_number,
    issueDate: invoice.issue_date,
    currency: invoice.currency,
    category: formatCategory(invoice.category),
    subtotal: formatMoney(invoice.subtotal, invoice.currency),
    tax: formatMoney(invoice.tax, invoice.currency),
    total: formatMoney(invoice.total, invoice.currency),
    status: RECORDED_STATUS,
  };
}
