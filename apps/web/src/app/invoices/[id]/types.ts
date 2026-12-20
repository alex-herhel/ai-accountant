import type { ReactNode } from "react";
import type { Invoice } from "@/types";

export type DetailRowProps = {
  label: string;
  children: ReactNode;
};

export type InvoiceDetailsProps = {
  invoice: Invoice;
};
