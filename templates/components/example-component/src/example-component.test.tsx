import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ExampleComponent } from "./example-component";

test("shows its content", () => {
  render(<ExampleComponent>Content</ExampleComponent>);

  const content = screen.getByText("Content");
  expect(content).toBeDefined();
});

test("renders nothing without content", () => {
  const { container } = render(<ExampleComponent>{null}</ExampleComponent>);
  expect(container.innerHTML).toBe("");
});
