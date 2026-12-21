import type { WarningItem } from "@ai-accountant/warning-list";
import { ROUTES } from "@/constants";
import {
  DRAFT_FIELDS,
  FLAGGED_BY_CHECK_MESSAGE,
  ISSUE_MESSAGES,
  OPEN_INVOICE_LABEL,
} from "./constants";
import type { DraftValues, DraftWarning, Extraction, InvoiceField } from "./types";

/** Starting values of the form: an empty string where the model found nothing. */
export function buildDraftValues(extraction: Extraction): DraftValues {
  const entries = DRAFT_FIELDS.map(({ name }) => [name, extraction[name] ?? ""]);
  return Object.fromEntries(entries);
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
