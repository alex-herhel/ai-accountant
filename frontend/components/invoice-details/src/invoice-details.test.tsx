import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { InvoiceDetails } from "./invoice-details";

const INVOICE = {
  supplier: "Synthetic Supplies",
  invoiceNumber: "S-100",
  issueDate: "2026-11-05",
  currency: "EUR",
  subtotal: "€1,000.00",
  tax: "€190.00",
  total: "€1,190.00",
  category: "Cloud & hosting",
  status: "Recorded",
};

test("shows the supplier as the page title", () => {
  render(<InvoiceDetails invoice={INVOICE} />);

  const heading = screen.getByRole("heading", { name: "Synthetic Supplies" });
  expect(heading).toBeDefined();
});

test("shows each amount next to its label", () => {
  const { container } = render(<InvoiceDetails invoice={INVOICE} />);
  expect(container.textContent).toContain("Subtotal€1,000.00Tax€190.00Total€1,190.00");
});

test("shows the category next to its label", () => {
  const { container } = render(<InvoiceDetails invoice={INVOICE} />);
  expect(container.textContent).toContain("CategoryCloud & hosting");
});

test("renders nothing without an invoice", () => {
  const invoice = null as unknown as typeof INVOICE;

  const { container } = render(<InvoiceDetails invoice={invoice} />);
  expect(container.innerHTML).toBe("");
});

test.each(Object.keys(INVOICE))("renders nothing when %s is empty", (field) => {
  const incompleteInvoice = { ...INVOICE, [field]: "" };

  const { container } = render(<InvoiceDetails invoice={incompleteInvoice} />);
  expect(container.innerHTML).toBe("");
});
