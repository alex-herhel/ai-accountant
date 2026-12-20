import { EmptyState } from "@ai-accountant/empty-state";
import { InvoiceRow } from "@ai-accountant/invoice-row";
import { HEADINGS, NO_INVOICES_MESSAGE } from "./constants";
import { styles } from "./styles";
import type { InvoiceTableProps } from "./types";

export function InvoiceTable({ invoices, emptyMessage = NO_INVOICES_MESSAGE }: InvoiceTableProps) {
  if (!Array.isArray(invoices)) {
    return null;
  }

  // An absent item would break the row keys; incomplete rows hide themselves.
  const presentInvoices = invoices.filter(Boolean);
  if (presentInvoices.length === 0) {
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
          {presentInvoices.map((invoice) => (
            <InvoiceRow key={invoice.id} invoice={invoice} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
