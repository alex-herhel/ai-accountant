import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { InvoiceTable } from "./invoice-table";

const INVOICE = {
  id: "1",
  href: "/invoices/1",
  supplier: "Synthetic Supplies",
  currency: "EUR",
  invoiceNumber: "S-100",
  issueDate: "2026-11-05",
  total: "€1,190.00",
  category: "Cloud & hosting",
  status: "Recorded",
};

test("shows a row for each invoice below the headings", () => {
  const secondInvoice = { ...INVOICE, id: "2" };
  render(<InvoiceTable invoices={[INVOICE, secondInvoice]} />);

  const rows = screen.getAllByRole("row");
  expect(rows).toHaveLength(3);
});

test("shows a message instead of an empty table", () => {
  render(<InvoiceTable invoices={[]} emptyMessage="No matches." />);

  const message = screen.getByText("No matches.");
  const table = screen.queryByRole("table");
  expect(message).toBeDefined();
  expect(table).toBeNull();
});

test("renders nothing without a list of invoices", () => {
  const invoices = null as unknown as (typeof INVOICE)[];

  const { container } = render(<InvoiceTable invoices={invoices} />);
  expect(container.innerHTML).toBe("");
});

test("skips absent invoices", () => {
  const invoices = [INVOICE, null] as (typeof INVOICE)[];
  render(<InvoiceTable invoices={invoices} />);

  const rows = screen.getAllByRole("row");
  expect(rows).toHaveLength(2);
});

test("shows the default message without invoices", () => {
  render(<InvoiceTable invoices={[]} />);

  const message = screen.getByText("No invoices yet. They’ll appear here when available.");
  expect(message).toBeDefined();
});
