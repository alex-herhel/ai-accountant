import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { InvoiceRow } from "./invoice-row";

const INVOICE = {
  id: "1",
  href: "/invoices/1",
  supplier: "Synthetic Supplies",
  currency: "EUR",
  invoiceNumber: "S-100",
  issueDate: "2026-11-05",
  total: "€1,190.00",
  status: "Recorded",
};

test("links the invoice number to its details", () => {
  render(
    <table>
      <tbody>
        <InvoiceRow invoice={INVOICE} />
      </tbody>
    </table>,
  );

  const link = screen.getByRole("link", { name: "S-100" });
  expect(link.getAttribute("href")).toBe("/invoices/1");
});
