/** Values are already formatted for display. */
export type InvoiceDetailsData = {
  supplier: string;
  invoiceNumber: string;
  issueDate: string;
  currency: string;
  category: string;
  subtotal: string;
  tax: string;
  total: string;
  status: string;
};

export type InvoiceDetailsProps = {
  invoice: InvoiceDetailsData;
};
