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

test.each([
  ["", "All invoices"],
  ["Invoices tracked", ""],
])("renders nothing when the label %j or the note %j is empty", (label, note) => {
  const { container } = render(
    <SummaryCard label={label} note={note}>
      {6}
    </SummaryCard>,
  );
  expect(container.innerHTML).toBe("");
});

test("renders nothing without a value", () => {
  const { container } = render(
    <SummaryCard label="Invoices tracked" note="All invoices">
      {null}
    </SummaryCard>,
  );
  expect(container.innerHTML).toBe("");
});
