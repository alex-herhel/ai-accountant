import { CENTS_PER_UNIT } from "./constants";
import { formatMoney } from "./format-money";
import type { Invoice } from "./types";

/** Returns one formatted total per currency: amounts in different currencies cannot be added. */
export function getTotalsByCurrency(invoices: Invoice[]) {
  const centsByCurrency = new Map<string, number>();

  for (const { currency, total } of invoices) {
    const amount = Number(total);
    const cents = Math.round(amount * CENTS_PER_UNIT);
    const previousCents = centsByCurrency.get(currency) ?? 0;
    centsByCurrency.set(currency, previousCents + cents);
  }

  const totals = [...centsByCurrency];
  return totals.map(([currency, cents]) => formatMoney(cents / CENTS_PER_UNIT, currency));
}
