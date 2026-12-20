import { MONEY_LOCALE } from "./constants";

export function formatMoney(value: string | number, currency: string) {
  const formatter = new Intl.NumberFormat(MONEY_LOCALE, { style: "currency", currency });
  const amount = Number(value);
  return formatter.format(amount);
}
