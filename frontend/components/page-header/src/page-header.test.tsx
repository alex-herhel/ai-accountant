import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PageHeader } from "./page-header";

test("shows the title as the main heading", () => {
  render(<PageHeader eyebrow="Workspace" title="Invoices" description="Browse invoices." />);

  const heading = screen.getByRole("heading", { level: 1, name: "Invoices" });
  expect(heading).toBeDefined();
});
