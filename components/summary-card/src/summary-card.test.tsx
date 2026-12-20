import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SummaryCard } from "./summary-card";

test("shows zero as a value", () => {
  render(
    <SummaryCard label="Invoices tracked" note="All invoices">
      {0}
    </SummaryCard>,
  );

  const card = screen.getByRole("article");
  expect(card.textContent).toBe("Invoices tracked0All invoices");
});
