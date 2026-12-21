import { DocumentRow } from "@ai-accountant/document-row";
import { EmptyState } from "@ai-accountant/empty-state";
import { HEADINGS, NO_DOCUMENTS_MESSAGE } from "./constants";
import { styles } from "./styles";
import type { DocumentTableItem, DocumentTableProps } from "./types";

function hasDocument(item: DocumentTableItem | null) {
  return Boolean(item?.document);
}

export function DocumentTable({ items, emptyMessage = NO_DOCUMENTS_MESSAGE }: DocumentTableProps) {
  if (!Array.isArray(items)) {
    return null;
  }

  // An item without a document would break the row keys; incomplete rows hide themselves.
  const presentItems = items.filter(hasDocument);
  if (presentItems.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className={styles.root}>
      <table className={styles.table}>
        <thead>
          <tr className={styles.headerRow}>
            {HEADINGS.map((heading) => (
              <th key={heading} className={styles.heading}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {presentItems.map(({ document, action }) => (
            <DocumentRow key={document.id} document={document} action={action} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
