"use client";

import { DocumentTable } from "@ai-accountant/document-table";
import { EmptyState } from "@ai-accountant/empty-state";
import { Link } from "@ai-accountant/link";
import { PageHeader } from "@ai-accountant/page-header";
import { Panel } from "@ai-accountant/panel";
import { buildDocumentItem } from "@/features/documents/build-document-item";
import { useDocuments } from "@/features/documents/use-documents";
import type { InvoiceDocument } from "@/features/documents/types";
import { styles } from "./styles";
import { ALL_DOCUMENTS_TITLE, FILE_COUNT_LABELS, HEADER, VIEW_INVOICE_LABEL } from "./constants";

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
  const { documents, statusMessage } = useDocuments();

  const items = documents?.map(buildTableItem);
  const fileCount = items && describeFileCount(items.length);

  return (
    <>
      <PageHeader {...HEADER} />

      <div className={styles.content}>
        <Panel title={ALL_DOCUMENTS_TITLE} aside={fileCount}>
          {items ? <DocumentTable items={items} /> : <EmptyState message={statusMessage} />}
        </Panel>
      </div>
    </>
  );
}
