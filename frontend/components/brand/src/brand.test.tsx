import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Brand } from "./brand";

test("shows the product name with its first letter as the mark", () => {
  render(<Brand name="Synthetic Books" />);

  const mark = screen.getByText("S");
  const name = screen.getByText("Synthetic Books");
  expect(name.contains(mark)).toBe(true);
});

test("renders nothing without a name", () => {
  const { container } = render(<Brand name="" />);
  expect(container.innerHTML).toBe("");
});
