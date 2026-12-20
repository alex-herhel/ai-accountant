/** Values are already formatted for display. */
export type InvoiceDetailsData = {
  supplier: string;
  invoiceNumber: string;
  issueDate: string;
  currency: string;
  subtotal: string;
  tax: string;
  total: string;
  status: string;
};

export type InvoiceDetailsProps = {
  invoice: InvoiceDetailsData;
};
