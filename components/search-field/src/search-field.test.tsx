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
