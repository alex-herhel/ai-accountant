import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Link } from "./link";

test("leads to the given address", () => {
  render(<Link href="/invoices">View invoices</Link>);

  const link = screen.getByRole("link", { name: "View invoices" });
  expect(link.getAttribute("href")).toBe("/invoices");
});
