"use client";

import { EmptyState } from "@ai-accountant/empty-state";
import { InvoiceTable } from "@ai-accountant/invoice-table";
import { Link } from "@ai-accountant/link";
import { PageHeader } from "@ai-accountant/page-header";
import { Panel } from "@ai-accountant/panel";
import { SummaryCard } from "@ai-accountant/summary-card";
import { ROUTES } from "@/constants";
import { buildInvoiceRow } from "@/features/invoices/build-invoice-row";
import { getTotalsByCurrency } from "@/features/invoices/get-totals-by-currency";
import { useInvoices } from "@/features/invoices/use-invoices";
import {
  CARDS,
  EMPTY_VALUE,
  HEADER,
  RECENT_INVOICES_LIMIT,
  RECENT_INVOICES_TITLE,
  VIEW_ALL_INVOICES_LABEL,
  VIEW_INVOICES_LABEL,
} from "./constants";
import { styles } from "./styles";

const viewInvoicesLink = (
  <Link href={ROUTES.invoices} variant="button">
    {VIEW_INVOICES_LABEL}
  </Link>
);

const viewAllInvoicesLink = <Link href={ROUTES.invoices}>{VIEW_ALL_INVOICES_LABEL}</Link>;

export default function DashboardPage() {
  const { invoices, statusMessage } = useInvoices();

  const totals = getTotalsByCurrency(invoices ?? []);
  const totalLines = totals.map((total) => <div key={total}>{total}</div>);
  // Amounts in different currencies cannot be added, so each currency has its own line.
  const shownTotals = totals.length ? totalLines : EMPTY_VALUE;
  const recentInvoices = invoices?.slice(0, RECENT_INVOICES_LIMIT);
  const rows = recentInvoices?.map(buildInvoiceRow);

  return (
    <>
      <PageHeader {...HEADER} action={viewInvoicesLink} />

      <section className={styles.cards}>
        <SummaryCard {...CARDS.count}>{invoices?.length ?? EMPTY_VALUE}</SummaryCard>
        <SummaryCard {...CARDS.totals}>{shownTotals}</SummaryCard>
        <SummaryCard {...CARDS.review}>{EMPTY_VALUE}</SummaryCard>
      </section>

      <Panel title={RECENT_INVOICES_TITLE} aside={viewAllInvoicesLink}>
        {rows ? <InvoiceTable invoices={rows} /> : <EmptyState message={statusMessage} />}
      </Panel>
    </>
  );
}
