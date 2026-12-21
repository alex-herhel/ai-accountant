import { expect, test } from "vitest";
import { buildInvoiceDetails } from "./build-invoice-details";
import { buildInvoiceRow } from "./build-invoice-row";
import { filterInvoices } from "./filter-invoices";
import { formatCategory } from "./format-category";
import { getTotalsByCurrency } from "./get-totals-by-currency";
import type { Invoice } from "./types";

const INVOICE: Invoice = {
  id: "1",
  supplier: "Synthetic Cloud",
  invoice_number: "S-100",
  issue_date: "2026-11-05",
  currency: "EUR",
  subtotal: "1000.00",
  tax: "190.00",
  total: "1190.00",
  category: "cloud_hosting",
};

test("builds a table row", () => {
  const row = buildInvoiceRow(INVOICE);
  expect(row).toEqual({
    id: "1",
    href: "/invoices/1",
    supplier: "Synthetic Cloud",
    currency: "EUR",
    invoiceNumber: "S-100",
    issueDate: "2026-11-05",
    total: "€1,190.00",
    category: "Cloud & hosting",
    status: "Recorded",
  });
});

test("formats every amount of the details", () => {
  const { subtotal, tax, total } = buildInvoiceDetails(INVOICE);
  expect([subtotal, tax, total]).toEqual(["€1,000.00", "€190.00", "€1,190.00"]);
});

test("shows the category label in the details", () => {
  const { category } = buildInvoiceDetails(INVOICE);
  expect(category).toBe("Cloud & hosting");
});

test("does not add amounts in different currencies", () => {
  const dollarInvoice = { ...INVOICE, currency: "USD", total: "20.00" };
  const totals = getTotalsByCurrency([INVOICE, dollarInvoice, INVOICE]);
  expect(totals).toEqual(["€2,380.00", "$20.00"]);
});

test("adds cents without rounding errors", () => {
  const first = { ...INVOICE, total: "0.10" };
  const second = { ...INVOICE, total: "0.20" };
  const totals = getTotalsByCurrency([first, second]);
  expect(totals).toEqual(["€0.30"]);
});

test.each([
  ["", 1],
  [" CLOUD ", 1],
  ["s-100", 1],
  ["zzz", 0],
])("finds invoices by %j", (query, count) => {
  const found = filterInvoices([INVOICE], query);
  expect(found).toHaveLength(count);
});

test.each([
  ["shipping", "Shipping"],
  [null, "Uncategorized"],
  ["snacks", "Uncategorized"],
])("shows the category %s as %s", (category, label) => {
  expect(formatCategory(category)).toBe(label);
});
