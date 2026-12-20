"use client";

import { EmptyState } from "@ai-accountant/empty-state";
import { InvoiceTable } from "@ai-accountant/invoice-table";
import { PageHeader } from "@ai-accountant/page-header";
import { Panel } from "@ai-accountant/panel";
import { SearchField } from "@ai-accountant/search-field";
import { useState } from "react";
import { buildInvoiceRow } from "@/features/invoices/build-invoice-row";
import { filterInvoices } from "@/features/invoices/filter-invoices";
import { useInvoices } from "@/features/invoices/use-invoices";
import { ALL_INVOICES_TITLE, HEADER, NO_MATCHES_MESSAGE, RECORDS_LABEL, SEARCH } from "./constants";

export default function InvoicesPage() {
  const { invoices, statusMessage } = useInvoices();
  const [query, setQuery] = useState("");

  const foundInvoices = invoices && filterInvoices(invoices, query);
  const rows = foundInvoices?.map(buildInvoiceRow);
  const recordCount = rows && `${rows.length} ${RECORDS_LABEL}`;

  // Without any invoices the table shows its own message instead of "no matches".
  const emptyMessage = invoices?.length ? NO_MATCHES_MESSAGE : undefined;

  return (
    <>
      <PageHeader {...HEADER} />
      <SearchField {...SEARCH} value={query} onChange={setQuery} />

      <Panel title={ALL_INVOICES_TITLE} aside={recordCount}>
        {rows ? (
          <InvoiceTable invoices={rows} emptyMessage={emptyMessage} />
        ) : (
          <EmptyState message={statusMessage} />
        )}
      </Panel>
    </>
  );
}
