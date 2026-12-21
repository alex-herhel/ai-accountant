import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import type { WarningItem } from "./types";
import { WarningList } from "./warning-list";

const MISMATCH = {
  id: "total_mismatch",
  message: "Subtotal 10.00 plus tax 2.00 is 12.00, but the total is 11.00.",
};
const DUPLICATE = {
  id: "duplicate_number",
  message: "An invoice with number S-100 from this supplier already exists.",
  links: [{ label: "Open invoice S-100", href: "/invoices/7" }],
};

test("shows each warning", () => {
  render(<WarningList warnings={[MISMATCH, DUPLICATE]} />);

  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(screen.getByText(MISMATCH.message)).toBeDefined();
});

test("links the records behind a warning", () => {
  render(<WarningList warnings={[DUPLICATE]} />);

  const link = screen.getByRole("link", { name: "Open invoice S-100" });
  expect(link.getAttribute("href")).toBe("/invoices/7");
});

test("says that warnings do not block", () => {
  render(<WarningList warnings={[MISMATCH]} />);

  const note = screen.getByText("Warnings do not block the confirmation and change nothing.");
  expect(note).toBeDefined();
});

test("renders nothing without warnings", () => {
  const { container } = render(<WarningList warnings={[]} />);
  expect(container.innerHTML).toBe("");
});

test("renders nothing without a list of warnings", () => {
  const warnings = null as unknown as WarningItem[];

  const { container } = render(<WarningList warnings={warnings} />);
  expect(container.innerHTML).toBe("");
});

test.each(["id", "message"])("skips a warning when %s is empty", (field) => {
  const incomplete = { ...MISMATCH, [field]: "" };
  render(<WarningList warnings={[incomplete, DUPLICATE]} />);

  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(1);
});

test("skips an absent warning", () => {
  const warnings = [null, MISMATCH] as WarningItem[];
  render(<WarningList warnings={warnings} />);

  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(1);
});
