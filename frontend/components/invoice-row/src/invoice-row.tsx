import { StatusBadge } from "@ai-accountant/status-badge";
import Link from "next/link";
import { REQUIRED_FIELDS } from "./constants";
import { styles } from "./styles";
import type { InvoiceRowData, InvoiceRowProps } from "./types";

function isComplete(invoice: InvoiceRowData | null) {
  return REQUIRED_FIELDS.every((field) => invoice?.[field]);
}

export function InvoiceRow({ invoice }: InvoiceRowProps) {
  if (!isComplete(invoice)) {
    return null;
  }

  return (
    <tr className={styles.root}>
      <td className={styles.supplier}>
        {invoice.supplier}
        <span className={styles.currency}>{invoice.currency}</span>
      </td>

      <td className={styles.cell}>
        <Link href={invoice.href}>{invoice.invoiceNumber}</Link>
      </td>

      <td className={styles.cell}>{invoice.issueDate}</td>
      <td className={styles.cell}>{invoice.total}</td>
      <td className={styles.cell}>{invoice.category}</td>

      <td className={styles.cell}>
        <StatusBadge label={invoice.status} />
      </td>
    </tr>
  );
}
