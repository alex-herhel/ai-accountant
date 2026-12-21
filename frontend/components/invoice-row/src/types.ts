/** Values are already formatted for display. */
export type InvoiceRowData = {
  id: string;
  href: string;
  supplier: string;
  currency: string;
  invoiceNumber: string;
  issueDate: string;
  total: string;
  category: string;
  status: string;
};

export type InvoiceRowProps = {
  invoice: InvoiceRowData;
};
