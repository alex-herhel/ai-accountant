import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { TextField } from "./text-field";

test("connects the label to the input", () => {
  render(<TextField label="Email" name="email" type="email" required />);

  const input = screen.getByLabelText<HTMLInputElement>("Email");
  expect(input.name).toBe("email");
  expect(input.type).toBe("email");
  expect(input.required).toBe(true);
});

test.each([
  ["", "email"],
  ["Email", ""],
])("renders nothing when the label %j or the name %j is empty", (label, name) => {
  const { container } = render(<TextField label={label} name={name} />);
  expect(container.innerHTML).toBe("");
});
