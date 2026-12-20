"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { InvoiceTable } from "@/components/invoice-table";
import { API_ENDPOINTS, INVOICES_LOAD_ERROR_MESSAGE, INVOICES_LOADING_MESSAGE } from "@/constants";
import { useApi } from "@/hooks/use-api";
import type { Invoice } from "@/types";
import { NO_MATCHES_MESSAGE } from "./constants";

function matchesQuery(invoice: Invoice, query: string) {
  const searchableText = `${invoice.supplier} ${invoice.invoice_number}`.toLowerCase();

  return searchableText.includes(query.trim().toLowerCase());
}

export default function InvoicesPage() {
  const { data: invoices, failed } = useApi<Invoice[]>(API_ENDPOINTS.invoices);
  const [query, setQuery] = useState("");

  const filtered = invoices?.filter((invoice) => matchesQuery(invoice, query));

  return (
    <AppShell active="Invoices">
      <div className="header-row">
        <div>
          <span className="eyebrow">Workspace</span>
          <h1>Invoices</h1>
          <p className="sub">Browse and inspect invoices in your workspace.</p>
        </div>
      </div>

      <div className="toolbar">
        <input
          className="search"
          type="search"
          aria-label="Search invoices"
          placeholder="Search supplier or invoice number"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <section className="panel">
        <div className="panel-head">
          <span className="panel-title">All invoices</span>
          {filtered && <span className="sub">{filtered.length} records</span>}
        </div>

        {filtered ? (
          <InvoiceTable
            invoices={filtered}
            emptyMessage={invoices?.length ? NO_MATCHES_MESSAGE : undefined}
          />
        ) : (
          <p className="empty">{failed ? INVOICES_LOAD_ERROR_MESSAGE : INVOICES_LOADING_MESSAGE}</p>
        )}
      </section>
    </AppShell>
  );
}
