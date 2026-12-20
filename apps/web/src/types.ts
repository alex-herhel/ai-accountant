export type User = {
  id: string;
  email: string;
};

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
