import { expect, test } from "vitest";
import {
  buildCategoryHint,
  buildCategoryNotes,
  buildDraftValues,
  buildFieldNotes,
  buildWarningItems,
  getCategorySuggestion,
} from "./build-review";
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
  category_suggestion: {
    category: "shipping",
    confidence: 0.85,
    source: "rule",
    needs_review: false,
  },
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

test("starts with a confident suggested category", () => {
  const values = buildDraftValues(EXTRACTION);
  expect(values.category).toBe("shipping");
});

test("starts without a category when the suggestion is unsure", () => {
  const unsure = { ...getCategorySuggestion(EXTRACTION), needs_review: true };

  const values = buildDraftValues({ ...EXTRACTION, category_suggestion: unsure });
  expect(values.category).toBe("");
  expect(buildCategoryNotes(unsure)).toEqual([
    "The suggestion is unsure. Choose the category yourself.",
  ]);
});

test("describes where the suggestion came from", () => {
  const suggestion = getCategorySuggestion(EXTRACTION);
  const hint = buildCategoryHint(suggestion);
  expect(hint).toBe("Suggested by a keyword in the supplier name: Shipping · 85%");
});

test("says when there is no suggestion", () => {
  const none = {
    category: "other" as const,
    confidence: 0,
    source: "none" as const,
    needs_review: true,
  };
  expect(buildCategoryHint(none)).toBe("No suggestion for this supplier");
});

test.each([
  ["missing", undefined],
  ["empty", null],
  [
    "an unknown category",
    { category: "snacks", confidence: 0.9, source: "rule", needs_review: false },
  ],
  ["no confidence", { category: "travel", source: "rule", needs_review: false }],
])("asks for a choice when the suggestion is %s", (_case, suggestion) => {
  const extraction = { ...EXTRACTION, category_suggestion: suggestion } as Extraction;

  expect(getCategorySuggestion(extraction)).toEqual({
    category: "other",
    confidence: 0,
    source: "none",
    needs_review: true,
  });
  expect(buildDraftValues(extraction).category).toBe("");
});
