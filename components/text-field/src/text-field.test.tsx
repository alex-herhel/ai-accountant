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
