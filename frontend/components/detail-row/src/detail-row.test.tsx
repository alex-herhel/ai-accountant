import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { DetailRow } from "./detail-row";

test("shows the label before the value", () => {
  const { container } = render(<DetailRow label="Currency" value="EUR" />);
  expect(container.textContent).toBe("CurrencyEUR");
});
