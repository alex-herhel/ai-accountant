import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { DocumentTable } from "./document-table";
import type { DocumentTableItem } from "./types";

const DOCUMENT = {
  id: "1",
  filename: "synthetic-invoice.pdf",
  size: "24 KB",
  uploadedAt: "2026-12-21",
  status: "Uploaded",
};

test("shows a row for each document below the headings", () => {
  const secondDocument = { ...DOCUMENT, id: "2" };
  render(<DocumentTable items={[{ document: DOCUMENT }, { document: secondDocument }]} />);

  const rows = screen.getAllByRole("row");
  expect(rows).toHaveLength(3);
});

test("shows the action of each document", () => {
  const action = <button type="button">Extract fields</button>;
  render(<DocumentTable items={[{ document: DOCUMENT, action }]} />);

  const button = screen.getByRole("button", { name: "Extract fields" });
  expect(button).toBeDefined();
});

test("shows a message instead of an empty table", () => {
  render(<DocumentTable items={[]} emptyMessage="Nothing here." />);

  const message = screen.getByText("Nothing here.");
  const table = screen.queryByRole("table");
  expect(message).toBeDefined();
  expect(table).toBeNull();
});

test("shows the default message without documents", () => {
  render(<DocumentTable items={[]} />);

  const message = screen.getByText("No documents yet. Upload a PDF invoice to start.");
  expect(message).toBeDefined();
});

test("renders nothing without a list of documents", () => {
  const items = null as unknown as DocumentTableItem[];

  const { container } = render(<DocumentTable items={items} />);
  expect(container.innerHTML).toBe("");
});

test("skips absent items and items without a document", () => {
  const items = [{ document: DOCUMENT }, null, {}] as DocumentTableItem[];
  render(<DocumentTable items={items} />);

  const rows = screen.getAllByRole("row");
  expect(rows).toHaveLength(2);
});
