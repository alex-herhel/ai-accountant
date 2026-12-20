"use client";

import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { InvoiceTable } from "@/components/invoice-table";
import {
  API_ENDPOINTS,
  EMPTY_VALUE,
  INVOICES_LOAD_ERROR_MESSAGE,
  INVOICES_LOADING_MESSAGE,
  ROUTES,
} from "@/constants";
import { useApi } from "@/hooks/use-api";
import { money, totalsByCurrency } from "@/lib/money";
import type { Invoice } from "@/types";
import { RECENT_INVOICES_LIMIT } from "./constants";
import type { InvoiceTotalsProps, SummaryCardProps } from "./types";

function SummaryCard({ label, note, children }: SummaryCardProps) {
  return (
    <article className="card">
      <div className="card-label">{label}</div>
      <div className="card-value">{children}</div>
      <div className="card-note">{note}</div>
    </article>
  );
}

function InvoiceTotals({ invoices }: InvoiceTotalsProps) {
  if (invoices.length === 0) {
    return EMPTY_VALUE;
  }

  return totalsByCurrency(invoices).map(({ currency, total }) => (
    <div key={currency}>{money(total, currency)}</div>
  ));
}

export default function DashboardPage() {
  const { data: invoices, failed } = useApi<Invoice[]>(API_ENDPOINTS.invoices);

  return (
    <AppShell active="Overview">
      <div className="header-row">
        <div>
          <span className="eyebrow">Overview</span>
          <h1>Welcome back</h1>
          <p className="sub">Here’s what’s happening with your invoices.</p>
        </div>

        <Link className="button" href={ROUTES.invoices}>
          View invoices
        </Link>
      </div>

      <section className="cards">
        <SummaryCard label="Invoices tracked" note="All invoices in your workspace">
          {invoices?.length ?? EMPTY_VALUE}
        </SummaryCard>

        <SummaryCard label="Total invoice value" note="Summed separately for each currency">
          <InvoiceTotals invoices={invoices ?? []} />
        </SummaryCard>

        <SummaryCard label="Needs review" note="Review workflows are coming later">
          {EMPTY_VALUE}
        </SummaryCard>
      </section>

      <section className="panel">
        <div className="panel-head">
          <span className="panel-title">Recent invoices</span>
          <Link href={ROUTES.invoices}>View all invoices →</Link>
        </div>

        {invoices ? (
          <InvoiceTable invoices={invoices.slice(0, RECENT_INVOICES_LIMIT)} />
        ) : (
          <p className="empty">{failed ? INVOICES_LOAD_ERROR_MESSAGE : INVOICES_LOADING_MESSAGE}</p>
        )}
      </section>
    </AppShell>
  );
}
