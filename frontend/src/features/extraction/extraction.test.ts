import { expect, test } from "vitest";
import { buildDraftValues, buildFieldNotes, buildWarningItems } from "./build-review";
import type { Extraction } from "./types";

const EXTRACTION: Extraction = {
  document_id: "1",
  supplier: "Synthetic Supplies",
  invoice_number: "S-100",
  issue_date: "2026-11-05",
  currency: "EUR",
  subtotal: "1000.00",
  tax: "190.00",
  total: null,
  issues: { total: "missing", supplier: "ambiguous" },
  warnings: [
    {
      code: "duplicate_number",
      message: "An invoice with number S-100 from this supplier already exists.",
      fields: ["supplier", "invoice_number"],
      invoice_ids: ["7"],
    },
  ],
  model: "synthetic-model",
  created_at: "2026-12-21T12:00:00Z",
};

test("starts the form with the draft values and empty missing ones", () => {
  const values = buildDraftValues(EXTRACTION);
  expect(values.supplier).toBe("Synthetic Supplies");
  expect(values.total).toBe("");
});

test("explains the issue of a field", () => {
  const notes = buildFieldNotes(EXTRACTION, "total");
  expect(notes).toEqual(["The model found no value. Enter it from the PDF."]);
});

test("points a flagged field to the warnings", () => {
  const notes = buildFieldNotes(EXTRACTION, "invoice_number");
  expect(notes).toEqual(["A check flagged this value. See the warnings."]);
});

test("gives both an issue and a warning", () => {
  const notes = buildFieldNotes(EXTRACTION, "supplier");
  expect(notes).toHaveLength(2);
});

test("gives no notes to a clean field", () => {
  const notes = buildFieldNotes(EXTRACTION, "tax");
  expect(notes).toEqual([]);
});

test("links a warning to the invoices behind it", () => {
  const [warning] = buildWarningItems(EXTRACTION);
  expect(warning).toEqual({
    id: "duplicate_number",
    message: "An invoice with number S-100 from this supplier already exists.",
    links: [{ label: "Open the existing invoice", href: "/invoices/7" }],
  });
});
