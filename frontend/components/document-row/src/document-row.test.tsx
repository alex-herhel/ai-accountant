import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, test } from "vitest";
import { DocumentRow } from "./document-row";
import type { DocumentRowData } from "./types";

const DOCUMENT = {
  id: "1",
  filename: "synthetic-invoice.pdf",
  size: "24 KB",
  uploadedAt: "2026-12-21",
  status: "Uploaded",
};

function renderRow(document: DocumentRowData, action?: ReactNode) {
  return render(
    <table>
      <tbody>
        <DocumentRow document={document} action={action} />
      </tbody>
    </table>,
  );
}

test("shows the document and its status", () => {
  renderRow(DOCUMENT);

  expect(screen.getByText("synthetic-invoice.pdf")).toBeTruthy();
  expect(screen.getByText("Uploaded")).toBeTruthy();
});

test("shows the action", () => {
  const action = <button type="button">Extract fields</button>;

  renderRow(DOCUMENT, action);
  expect(screen.getByRole("button", { name: "Extract fields" })).toBeTruthy();
});

test("keeps an empty action cell without an action", () => {
  const { container } = renderRow(DOCUMENT);

  const cells = container.querySelectorAll("td");
  expect(cells).toHaveLength(5);
});

test("renders nothing without a document", () => {
  const document = null as unknown as DocumentRowData;

  const { container } = renderRow(document);
  const body = container.querySelector("tbody");
  expect(body?.innerHTML).toBe("");
});

test.each(Object.keys(DOCUMENT))("renders nothing when %s is empty", (field) => {
  const incompleteDocument = { ...DOCUMENT, [field]: "" };

  const { container } = renderRow(incompleteDocument);
  const body = container.querySelector("tbody");
  expect(body?.innerHTML).toBe("");
});
