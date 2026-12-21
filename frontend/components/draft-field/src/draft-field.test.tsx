import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { DraftField } from "./draft-field";
import type { DraftFieldProps } from "./types";

const PROPS = {
  label: "Supplier",
  name: "supplier",
  value: "Synthetic Supplies",
  onChange: vi.fn(),
};

test("shows the value in a labelled input", () => {
  render(<DraftField {...PROPS} />);

  const input = screen.getByLabelText<HTMLInputElement>("Supplier");
  expect(input.value).toBe("Synthetic Supplies");
  expect(input.name).toBe("supplier");
});

test("passes the edited value on", () => {
  const onChange = vi.fn();
  render(<DraftField {...PROPS} onChange={onChange} />);

  const input = screen.getByLabelText("Supplier");
  fireEvent.change(input, { target: { value: "Synthetic Cloud" } });
  expect(onChange).toHaveBeenCalledWith("Synthetic Cloud");
});

test("shows an empty input for a missing value", () => {
  render(<DraftField {...PROPS} value="" />);

  const input = screen.getByLabelText<HTMLInputElement>("Supplier");
  expect(input.value).toBe("");
});

test("marks the input and describes it with its notes", () => {
  render(<DraftField {...PROPS} notes={["The value is ambiguous."]} />);

  const input = screen.getByRole("textbox", { description: "The value is ambiguous." });
  expect(input.getAttribute("aria-invalid")).toBe("true");
});

test("names the input only by its label", () => {
  render(<DraftField {...PROPS} notes={["The value is ambiguous."]} />);

  const input = screen.getByRole("textbox", { name: "Supplier" });
  expect(input).toBeDefined();
});

test("shows a repeated note once", () => {
  render(<DraftField {...PROPS} notes={["Check the total.", "Check the total."]} />);

  const notes = screen.getAllByRole("listitem");
  expect(notes).toHaveLength(1);
});

test("shows no notes without problems", () => {
  render(<DraftField {...PROPS} notes={[]} />);

  const input = screen.getByLabelText("Supplier");
  expect(input.getAttribute("aria-invalid")).toBe("false");
  expect(screen.queryByRole("list")).toBeNull();
});

test.each(["label", "name"])("renders nothing when %s is empty", (prop) => {
  const props = { ...PROPS, [prop]: "" };

  const { container } = render(<DraftField {...props} />);
  expect(container.innerHTML).toBe("");
});

test("renders nothing without a handler", () => {
  const onChange = undefined as unknown as DraftFieldProps["onChange"];

  const { container } = render(<DraftField {...PROPS} onChange={onChange} />);
  expect(container.innerHTML).toBe("");
});
