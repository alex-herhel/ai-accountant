import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { EmptyState } from "./empty-state";

test("shows the message", () => {
  render(<EmptyState message="Loading invoices…" />);

  const message = screen.getByText("Loading invoices…");
  expect(message).toBeDefined();
});

test("renders nothing without a message", () => {
  const { container } = render(<EmptyState message="" />);
  expect(container.innerHTML).toBe("");
});
