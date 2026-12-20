import { StatusBadge } from "@ai-accountant/status-badge";
import Link from "next/link";
import { styles } from "./invoice-row.styles";
import type { InvoiceRowProps } from "./invoice-row.types";

export function InvoiceRow({ invoice }: InvoiceRowProps) {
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

      <td className={styles.cell}>
        <StatusBadge label={invoice.status} />
      </td>
    </tr>
  );
}
