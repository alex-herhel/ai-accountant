import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { StatusBadge } from "./status-badge";

test("shows the status", () => {
  render(<StatusBadge label="Recorded" />);

  const status = screen.getByText("Recorded");
  expect(status).toBeDefined();
});

test("renders nothing without a status", () => {
  const { container } = render(<StatusBadge label="" />);
  expect(container.innerHTML).toBe("");
});
