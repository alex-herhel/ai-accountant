import { NO_TOTALS_VALUE } from "./invoice-totals.constants";
import type { InvoiceTotalsProps } from "./invoice-totals.types";

export function InvoiceTotals({ totals }: InvoiceTotalsProps) {
  if (totals.length === 0) {
    return NO_TOTALS_VALUE;
  }

  return totals.map((total) => <div key={total}>{total}</div>);
}
