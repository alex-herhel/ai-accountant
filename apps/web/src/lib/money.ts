import { CENTS_PER_UNIT, MONEY_LOCALE } from "@/lib/money.constants";
import type { Invoice } from "@/types";

export function money(value: string | number, currency: string) {
  return new Intl.NumberFormat(MONEY_LOCALE, { style: "currency", currency }).format(Number(value));
}

/** Sums totals separately for each currency: amounts in different currencies cannot be added. */
export function totalsByCurrency(invoices: Invoice[]) {
  const centsByCurrency = new Map<string, number>();

  for (const { currency, total } of invoices) {
    const cents = Math.round(Number(total) * CENTS_PER_UNIT);
    centsByCurrency.set(currency, (centsByCurrency.get(currency) ?? 0) + cents);
  }

  return Array.from(centsByCurrency, ([currency, cents]) => ({
    currency,
    total: cents / CENTS_PER_UNIT,
  }));
}
