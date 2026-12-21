"use client";

import { Button } from "@ai-accountant/button";
import { CategoryField } from "@ai-accountant/category-field";
import { DraftField } from "@ai-accountant/draft-field";
import { EmptyState } from "@ai-accountant/empty-state";
import { Link } from "@ai-accountant/link";
import { PageHeader } from "@ai-accountant/page-header";
import { WarningList } from "@ai-accountant/warning-list";
import { useParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { ROUTES } from "@/constants";
import {
  buildCategoryHint,
  buildCategoryNotes,
  buildDraftValues,
  buildFieldNotes,
  buildWarningItems,
  getCategorySuggestion,
} from "@/features/extraction/build-review";
import {
  CATEGORY_LABEL,
  CATEGORY_OPTIONS,
  DRAFT_FIELDS,
  EXTRACTION_LOAD_ERROR_MESSAGE,
  EXTRACTION_LOADING_MESSAGE,
  EXTRACTION_NOT_FOUND_MESSAGE,
} from "@/features/extraction/constants";
import type { DraftValues } from "@/features/extraction/types";
import { useConfirmDraft } from "@/features/extraction/use-confirm-draft";
import { useDocumentPdf } from "@/features/extraction/use-document-pdf";
import { useExtraction } from "@/features/extraction/use-extraction";
import {
  BACK_LABEL,
  CONFIRM_LABEL,
  CHOOSE_CATEGORY_NOTE,
  CONFIRM_NOTE,
  CONFIRMING_LABEL,
  HEADER,
  PDF_LOAD_ERROR_MESSAGE,
  PDF_LOADING_MESSAGE,
  PDF_TITLE,
} from "./constants";
import { styles } from "./styles";

export default function ReviewDraftPage() {
  const { id } = useParams<{ id: string }>();
  const { extraction, failed, notFound } = useExtraction(id);
  const pdf = useDocumentPdf(id);
  const confirmation = useConfirmDraft(id);
  // Null until the user edits a field; the draft values are shown before that.
  const [editedValues, setEditedValues] = useState<DraftValues | null>(null);

  function getStatusMessage() {
    if (notFound) return EXTRACTION_NOT_FOUND_MESSAGE;
    if (failed) return EXTRACTION_LOAD_ERROR_MESSAGE;
    return EXTRACTION_LOADING_MESSAGE;
  }

  const back = (
    <p>
      <Link href={ROUTES.documents} variant="muted">
        {BACK_LABEL}
      </Link>
    </p>
  );

  if (!extraction) {
    const statusMessage = getStatusMessage();
    return (
      <>
        {back}
        <EmptyState message={statusMessage} />
      </>
    );
  }

  const values = editedValues ?? buildDraftValues(extraction);
  const warnings = buildWarningItems(extraction);
  const pdfMessage = pdf.failed ? PDF_LOAD_ERROR_MESSAGE : PDF_LOADING_MESSAGE;

  const suggestion = getCategorySuggestion(extraction);
  const canConfirm = Boolean(values.category) && !confirmation.confirming;

  function changeField(field: keyof DraftValues, value: string) {
    setEditedValues({ ...values, [field]: value });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void confirmation.confirm(values);
  }

  return (
    <>
      {back}
      <PageHeader {...HEADER} />

      <div className={styles.layout}>
        {pdf.pdfUrl ? (
          <iframe className={styles.pdf} src={pdf.pdfUrl} title={PDF_TITLE} />
        ) : (
          <EmptyState message={pdfMessage} />
        )}

        <form className={styles.form} onSubmit={submit}>
          <WarningList warnings={warnings} />

          {DRAFT_FIELDS.map((field) => (
            <DraftField
              key={field.name}
              label={field.label}
              name={field.name}
              value={values[field.name]}
              notes={buildFieldNotes(extraction, field.name)}
              onChange={(value) => changeField(field.name, value)}
            />
          ))}

          <CategoryField
            label={CATEGORY_LABEL}
            name="category"
            options={CATEGORY_OPTIONS}
            value={values.category}
            hint={buildCategoryHint(suggestion)}
            notes={buildCategoryNotes(suggestion)}
            onChange={(value) => changeField("category", value)}
          />

          <div className={styles.confirm}>
            <p className={styles.note}>{values.category ? CONFIRM_NOTE : CHOOSE_CATEGORY_NOTE}</p>
            <Button type="submit" disabled={!canConfirm}>
              {confirmation.confirming ? CONFIRMING_LABEL : CONFIRM_LABEL}
            </Button>
            {confirmation.error && (
              <p className={styles.error} role="alert">
                {confirmation.error}
              </p>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
