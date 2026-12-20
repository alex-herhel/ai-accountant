import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Link } from "./link";

test("leads to the given address", () => {
  render(<Link href="/invoices">View invoices</Link>);

  const link = screen.getByRole("link", { name: "View invoices" });
  expect(link.getAttribute("href")).toBe("/invoices");
});

test.each([
  ["View invoices", ""],
  ["", "/invoices"],
])("renders nothing when the text %j or the address %j is empty", (text, href) => {
  const { container } = render(<Link href={href}>{text}</Link>);
  expect(container.innerHTML).toBe("");
});
