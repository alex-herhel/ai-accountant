import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { InvoiceTotals } from "./invoice-totals";

test("shows each currency separately", () => {
  render(<InvoiceTotals totals={["€10.00", "$20.00"]} />);

  const totals = screen.getAllByText(/\.00/);
  expect(totals).toHaveLength(2);
});

test("shows a dash without invoices", () => {
  const { container } = render(<InvoiceTotals totals={[]} />);
  expect(container.textContent).toBe("—");
});

test("renders nothing without a list of totals", () => {
  const totals = null as unknown as string[];

  const { container } = render(<InvoiceTotals totals={totals} />);
  expect(container.innerHTML).toBe("");
});

test("skips empty totals", () => {
  const { container } = render(<InvoiceTotals totals={["€10.00", ""]} />);
  expect(container.textContent).toBe("€10.00");
});
