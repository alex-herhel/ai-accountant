"use client";

import { Button } from "@ai-accountant/button";
import { DocumentTable } from "@ai-accountant/document-table";
import { EmptyState } from "@ai-accountant/empty-state";
import { FileUploadField } from "@ai-accountant/file-upload-field";
import { Link } from "@ai-accountant/link";
import { PageHeader } from "@ai-accountant/page-header";
import { Panel } from "@ai-accountant/panel";
import { buildDocumentItem } from "@/features/documents/build-document-item";
import { useDocuments } from "@/features/documents/use-documents";
import { useStartExtraction } from "@/features/documents/use-start-extraction";
import { useUploadDocument } from "@/features/documents/use-upload-document";
import type { InvoiceDocument } from "@/features/documents/types";
import { styles } from "./styles";
import {
  ALL_DOCUMENTS_TITLE,
  EXTRACT_LABEL,
  EXTRACTING_LABEL,
  FILE_COUNT_LABELS,
  HEADER,
  REVIEW_LABEL,
  UPLOAD,
  VIEW_INVOICE_LABEL,
} from "./constants";

function describeFileCount(count: number) {
  const label = count === 1 ? FILE_COUNT_LABELS.one : FILE_COUNT_LABELS.many;
  return `${count} ${label}`;
}

export default function DocumentsPage() {
  const { documents, statusMessage, reload } = useDocuments();
  const { upload, uploading, error } = useUploadDocument(reload);
  const extraction = useStartExtraction(reload);

  function renderAction(document: InvoiceDocument) {
    const { invoiceHref, canExtract, reviewHref } = buildDocumentItem(document);
    if (invoiceHref) {
      return (
        <Link href={invoiceHref} variant="accent">
          {VIEW_INVOICE_LABEL}
        </Link>
      );
    }

    if (reviewHref) {
      return (
        <Link href={reviewHref} variant="accent">
          {REVIEW_LABEL}
        </Link>
      );
    }

    if (!canExtract) return null;

    const isExtracting = extraction.extractingId === document.id;
    return (
      <Button
        disabled={extraction.extractingId !== null}
        onClick={() => extraction.extract(document.id)}
      >
        {isExtracting ? EXTRACTING_LABEL : EXTRACT_LABEL}
      </Button>
    );
  }

  function buildTableItem(document: InvoiceDocument) {
    const { row } = buildDocumentItem(document);
    const action = renderAction(document);
    return { document: row, action };
  }

  const items = documents?.map(buildTableItem);
  const fileCount = items && describeFileCount(items.length);

  return (
    <>
      <PageHeader {...HEADER} />

      <div className={styles.upload}>
        <FileUploadField
          label={uploading ? UPLOAD.uploadingLabel : UPLOAD.label}
          accept={UPLOAD.accept}
          disabled={uploading}
          error={error}
          onSelect={upload}
        />
      </div>

      {extraction.error && (
        <p className={styles.error} role="alert">
          {extraction.error}
        </p>
      )}

      <Panel title={ALL_DOCUMENTS_TITLE} aside={fileCount}>
        {items ? <DocumentTable items={items} /> : <EmptyState message={statusMessage} />}
      </Panel>
    </>
  );
}
