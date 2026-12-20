import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { CardGrid } from "./card-grid";

test("shows its cards", () => {
  render(<CardGrid>First card</CardGrid>);

  const card = screen.getByText("First card");
  expect(card).toBeDefined();
});
