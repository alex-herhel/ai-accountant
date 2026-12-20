/** Amounts are decimal strings, as the API returns them. */
export type Invoice = {
  id: string;
  supplier: string;
  invoice_number: string;
  issue_date: string;
  currency: string;
  subtotal: string;
  tax: string;
  total: string;
};
