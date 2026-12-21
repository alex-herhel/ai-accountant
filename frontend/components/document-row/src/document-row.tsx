import { StatusBadge } from "@ai-accountant/status-badge";
import { REQUIRED_FIELDS } from "./constants";
import { styles } from "./styles";
import type { DocumentRowData, DocumentRowProps } from "./types";

function isComplete(document: DocumentRowData | null) {
  return REQUIRED_FIELDS.every((field) => document?.[field]);
}

export function DocumentRow({ document, action }: DocumentRowProps) {
  if (!isComplete(document)) {
    return null;
  }

  return (
    <tr className={styles.root}>
      <td className={styles.filename}>{document.filename}</td>
      <td className={styles.cell}>{document.size}</td>
      <td className={styles.cell}>{document.uploadedAt}</td>

      <td className={styles.cell}>
        <StatusBadge label={document.status} />
      </td>

      {/* The cell stays without an action, so every row keeps the same columns. */}
      <td className={styles.action}>{action}</td>
    </tr>
  );
}
