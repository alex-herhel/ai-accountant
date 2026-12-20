import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { SearchField } from "./search-field";

test("reports the typed text", () => {
  const onChange = vi.fn();
  render(<SearchField label="Search" placeholder="Supplier" value="" onChange={onChange} />);

  const input = screen.getByLabelText("Search");
  fireEvent.change(input, { target: { value: "cloud" } });
  expect(onChange).toHaveBeenCalledWith("cloud");
});

test.each([
  ["", "Supplier"],
  ["Search", ""],
])("renders nothing when the label %j or the placeholder %j is empty", (label, placeholder) => {
  const { container } = render(
    <SearchField label={label} placeholder={placeholder} value="" onChange={vi.fn()} />,
  );
  expect(container.innerHTML).toBe("");
});

test("renders nothing without a value", () => {
  const value = undefined as unknown as string;

  const { container } = render(
    <SearchField label="Search" placeholder="Supplier" value={value} onChange={vi.fn()} />,
  );
  expect(container.innerHTML).toBe("");
});

test("renders nothing without a change handler", () => {
  const onChange = undefined as unknown as () => void;

  const { container } = render(
    <SearchField label="Search" placeholder="Supplier" value="" onChange={onChange} />,
  );
  expect(container.innerHTML).toBe("");
});
