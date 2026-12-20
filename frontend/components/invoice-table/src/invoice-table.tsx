import { EmptyState } from "@ai-accountant/empty-state";
import { InvoiceRow } from "@ai-accountant/invoice-row";
import { HEADINGS, NO_INVOICES_MESSAGE } from "./invoice-table.constants";
import { styles } from "./invoice-table.styles";
import type { InvoiceTableProps } from "./invoice-table.types";

export function InvoiceTable({ invoices, emptyMessage = NO_INVOICES_MESSAGE }: InvoiceTableProps) {
  if (invoices.length === 0) {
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
          {invoices.map((invoice) => (
            <InvoiceRow key={invoice.id} invoice={invoice} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
