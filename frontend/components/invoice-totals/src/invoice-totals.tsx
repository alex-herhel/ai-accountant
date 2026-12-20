import { NO_TOTALS_VALUE } from "./constants";
import type { InvoiceTotalsProps } from "./types";

export function InvoiceTotals({ totals }: InvoiceTotalsProps) {
  if (!Array.isArray(totals)) {
    return null;
  }

  const shownTotals = totals.filter(Boolean);
  if (shownTotals.length === 0) {
    return NO_TOTALS_VALUE;
  }

  return shownTotals.map((total) => <div key={total}>{total}</div>);
}
