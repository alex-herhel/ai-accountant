"use client";

import { DocumentTable } from "@ai-accountant/document-table";
import { EmptyState } from "@ai-accountant/empty-state";
import { FileUploadField } from "@ai-accountant/file-upload-field";
import { Link } from "@ai-accountant/link";
import { PageHeader } from "@ai-accountant/page-header";
import { Panel } from "@ai-accountant/panel";
import { buildDocumentItem } from "@/features/documents/build-document-item";
import { useDocuments } from "@/features/documents/use-documents";
import { useUploadDocument } from "@/features/documents/use-upload-document";
import type { InvoiceDocument } from "@/features/documents/types";
import { styles } from "./styles";
import {
  ALL_DOCUMENTS_TITLE,
  FILE_COUNT_LABELS,
  HEADER,
  UPLOAD,
  VIEW_INVOICE_LABEL,
} from "./constants";

function buildTableItem(document: InvoiceDocument) {
  const { row, invoiceHref } = buildDocumentItem(document);
  const action = invoiceHref && (
    <Link href={invoiceHref} variant="accent">
      {VIEW_INVOICE_LABEL}
    </Link>
  );

  return { document: row, action };
}

function describeFileCount(count: number) {
  const label = count === 1 ? FILE_COUNT_LABELS.one : FILE_COUNT_LABELS.many;
  return `${count} ${label}`;
}

export default function DocumentsPage() {
  const { documents, statusMessage, reload } = useDocuments();
  const { upload, uploading, error } = useUploadDocument(reload);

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

      <Panel title={ALL_DOCUMENTS_TITLE} aside={fileCount}>
        {items ? <DocumentTable items={items} /> : <EmptyState message={statusMessage} />}
      </Panel>
    </>
  );
}
