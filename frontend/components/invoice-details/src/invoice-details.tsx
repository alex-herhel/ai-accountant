import { DetailRow } from "@ai-accountant/detail-row";
import { PageHeader } from "@ai-accountant/page-header";
import { Panel } from "@ai-accountant/panel";
import { StatusBadge } from "@ai-accountant/status-badge";
import { AMOUNTS_TITLE, EYEBROW, INFORMATION_TITLE, LABELS } from "./invoice-details.constants";
import { styles } from "./invoice-details.styles";
import type { InvoiceDetailsProps } from "./invoice-details.types";

export function InvoiceDetails({ invoice }: InvoiceDetailsProps) {
  const description = `Invoice ${invoice.invoiceNumber} · Issued ${invoice.issueDate}`;

  return (
    <>
      <PageHeader eyebrow={EYEBROW} title={invoice.supplier} description={description} />

      <div className={styles.panels}>
        <Panel title={INFORMATION_TITLE} aside={<StatusBadge label={invoice.status} />}>
          <div className={styles.rows}>
            <DetailRow label={LABELS.supplier} value={invoice.supplier} />
            <DetailRow label={LABELS.invoiceNumber} value={invoice.invoiceNumber} />
            <DetailRow label={LABELS.issueDate} value={invoice.issueDate} />
            <DetailRow label={LABELS.currency} value={invoice.currency} />
          </div>
        </Panel>

        <Panel title={AMOUNTS_TITLE}>
          <div className={styles.rows}>
            <DetailRow label={LABELS.subtotal} value={invoice.subtotal} />
            <DetailRow label={LABELS.tax} value={invoice.tax} />
            <DetailRow label={LABELS.total} value={invoice.total} />
          </div>
        </Panel>
      </div>
    </>
  );
}
