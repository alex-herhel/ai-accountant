import type { WarningItem } from "@ai-accountant/warning-list";
import { ROUTES } from "@/constants";
import {
  CATEGORY_OPTIONS,
  CATEGORY_REVIEW_MESSAGE,
  CATEGORY_SOURCE_TEXTS,
  DRAFT_FIELDS,
  FLAGGED_BY_CHECK_MESSAGE,
  NO_CATEGORY_SUGGESTION,
  ISSUE_MESSAGES,
  OPEN_INVOICE_LABEL,
  PERCENT,
} from "./constants";
import type {
  CategorySuggestion,
  DraftValues,
  DraftWarning,
  Extraction,
  InvoiceField,
} from "./types";

function isKnownCategory(category: unknown) {
  return CATEGORY_OPTIONS.some(({ value }) => value === category);
}

/** The suggestion of the API, or none when it is missing or malformed: API data is not typed. */
export function getCategorySuggestion(extraction: Extraction): CategorySuggestion {
  const suggestion = extraction.category_suggestion;
  const isUsable =
    isKnownCategory(suggestion?.category) &&
    typeof suggestion?.confidence === "number" &&
    typeof suggestion.needs_review === "boolean" &&
    suggestion.source in CATEGORY_SOURCE_TEXTS;

  return isUsable ? suggestion : NO_CATEGORY_SUGGESTION;
}

/**
 * Starting values of the form: an empty string where the model found nothing.
 * An unsure category starts empty, so the user has to choose it before confirming.
 */
export function buildDraftValues(extraction: Extraction): DraftValues {
  const entries = DRAFT_FIELDS.map(({ name }) => [name, extraction[name] ?? ""]);
  const fields = Object.fromEntries(entries);
  const suggestion = getCategorySuggestion(extraction);
  const category = suggestion.needs_review ? "" : suggestion.category;
  return { ...fields, category };
}

/** For example "Suggested by a keyword in the supplier name: Shipping · 85%". */
export function buildCategoryHint(suggestion: CategorySuggestion) {
  const source = CATEGORY_SOURCE_TEXTS[suggestion.source];
  if (suggestion.source === "none") return source;

  const option = CATEGORY_OPTIONS.find(({ value }) => value === suggestion.category);
  const percent = Math.round(suggestion.confidence * PERCENT);
  return `${source}: ${option?.label} · ${percent}%`;
}

export function buildCategoryNotes(suggestion: CategorySuggestion) {
  return suggestion.needs_review ? [CATEGORY_REVIEW_MESSAGE] : [];
}

/** The problems of one field: its extraction issue and the checks that flagged it. */
export function buildFieldNotes(extraction: Extraction, field: InvoiceField) {
  const notes: string[] = [];
  const issue = extraction.issues[field];
  if (issue) notes.push(ISSUE_MESSAGES[issue]);

  const isFlagged = extraction.warnings.some((warning) => warning.fields.includes(field));
  if (isFlagged) notes.push(FLAGGED_BY_CHECK_MESSAGE);

  return notes;
}

function buildWarningItem(warning: DraftWarning): WarningItem {
  const links = warning.invoice_ids.map((invoiceId) => ({
    label: OPEN_INVOICE_LABEL,
    href: `${ROUTES.invoices}/${invoiceId}`,
  }));

  return { id: warning.code, message: warning.message, links };
}

export function buildWarningItems(extraction: Extraction) {
  return extraction.warnings.map(buildWarningItem);
}
