import type { ReactNode } from "react";
import type { Invoice } from "@/types";

export type SummaryCardProps = {
  label: string;
  note: string;
  children: ReactNode;
};

export type InvoiceTotalsProps = {
  invoices: Invoice[];
};
