import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { CategoryField } from "./category-field";
import type { CategoryFieldProps, CategoryOption } from "./types";

const OPTIONS = [
  { value: "software", label: "Software" },
  { value: "travel", label: "Travel" },
];
const PROPS = {
  label: "Category",
  name: "category",
  options: OPTIONS,
  value: "",
  onChange: vi.fn(),
};

test("offers the categories after an empty choice", () => {
  render(<CategoryField {...PROPS} />);

  const select = screen.getByLabelText<HTMLSelectElement>("Category");
  const labels = [...select.options].map((option) => option.text);
  expect(labels).toEqual(["Choose a category", "Software", "Travel"]);
  expect(select.value).toBe("");
});

test("shows the chosen category", () => {
  render(<CategoryField {...PROPS} value="travel" />);

  const select = screen.getByLabelText<HTMLSelectElement>("Category");
  expect(select.value).toBe("travel");
});

test("passes the choice on", () => {
  const onChange = vi.fn();
  render(<CategoryField {...PROPS} onChange={onChange} />);

  const select = screen.getByLabelText("Category");
  fireEvent.change(select, { target: { value: "software" } });
  expect(onChange).toHaveBeenCalledWith("software");
});

test("describes the field with the hint", () => {
  render(<CategoryField {...PROPS} hint="Suggested by keyword · 85%" />);

  const select = screen.getByRole("combobox", { description: "Suggested by keyword · 85%" });
  expect(select.getAttribute("aria-invalid")).toBe("false");
});

test("marks the field with its notes", () => {
  render(<CategoryField {...PROPS} notes={["The suggestion is unsure. Choose the category."]} />);

  const select = screen.getByRole("combobox", { name: "Category" });
  expect(select.getAttribute("aria-invalid")).toBe("true");
  expect(screen.getByText("The suggestion is unsure. Choose the category.")).toBeDefined();
});

test.each(["label", "name"])("renders nothing when %s is empty", (prop) => {
  const props = { ...PROPS, [prop]: "" };

  const { container } = render(<CategoryField {...props} />);
  expect(container.innerHTML).toBe("");
});

test("renders nothing without options", () => {
  const { container } = render(<CategoryField {...PROPS} options={[]} />);
  expect(container.innerHTML).toBe("");
});

test("renders nothing without a list of options", () => {
  const options = null as unknown as CategoryOption[];

  const { container } = render(<CategoryField {...PROPS} options={options} />);
  expect(container.innerHTML).toBe("");
});

test("skips incomplete options", () => {
  const options = [...OPTIONS, null, { value: "", label: "Empty" }] as CategoryOption[];
  render(<CategoryField {...PROPS} options={options} />);

  const select = screen.getByLabelText<HTMLSelectElement>("Category");
  expect(select.options).toHaveLength(3);
});

test("renders nothing without a handler", () => {
  const onChange = undefined as unknown as CategoryFieldProps["onChange"];

  const { container } = render(<CategoryField {...PROPS} onChange={onChange} />);
  expect(container.innerHTML).toBe("");
});
