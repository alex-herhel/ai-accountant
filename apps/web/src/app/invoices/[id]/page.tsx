"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { API_ENDPOINTS, ROUTES } from "@/constants";
import { useApi } from "@/hooks/use-api";
import { money } from "@/lib/money";
import type { Invoice } from "@/types";
import {
  INVOICE_LOAD_ERROR_MESSAGE,
  INVOICE_LOADING_MESSAGE,
  INVOICE_NOT_FOUND_MESSAGE,
} from "./constants";
import type { DetailRowProps, InvoiceDetailsProps } from "./types";

function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className="detail-row">
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}

function InvoiceDetails({ invoice }: InvoiceDetailsProps) {
  return (
    <>
      <span className="eyebrow">Invoice details</span>
      <h1>{invoice.supplier}</h1>
      <p className="sub">
        Invoice {invoice.invoice_number} · Issued {invoice.issue_date}
      </p>

      <div className="detail-grid" style={{ marginTop: 24 }}>
        <section className="panel">
          <div className="panel-head">
            <span className="panel-title">Invoice information</span>
            <span className="status">Recorded</span>
          </div>

          <div className="detail-list">
            <DetailRow label="Supplier">{invoice.supplier}</DetailRow>
            <DetailRow label="Invoice number">{invoice.invoice_number}</DetailRow>
            <DetailRow label="Issue date">{invoice.issue_date}</DetailRow>
            <DetailRow label="Currency">{invoice.currency}</DetailRow>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <span className="panel-title">Amount breakdown</span>
          </div>

          <div className="detail-list">
            <DetailRow label="Subtotal">{money(invoice.subtotal, invoice.currency)}</DetailRow>
            <DetailRow label="Tax">{money(invoice.tax, invoice.currency)}</DetailRow>
            <DetailRow label="Total">{money(invoice.total, invoice.currency)}</DetailRow>
          </div>
        </section>
      </div>
    </>
  );
}

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();

  // The API has no single-invoice endpoint, so the invoice is picked from the list.
  const { data: invoices, failed } = useApi<Invoice[]>(API_ENDPOINTS.invoices);
  const invoice = invoices?.find((item) => item.id === id);

  function statusMessage() {
    if (failed) return INVOICE_LOAD_ERROR_MESSAGE;
    if (invoices) return INVOICE_NOT_FOUND_MESSAGE;

    return INVOICE_LOADING_MESSAGE;
  }

  return (
    <AppShell active="Invoices">
      <p>
        <Link className="sub" href={ROUTES.invoices}>
          ← Back to invoices
        </Link>
      </p>

      {invoice ? <InvoiceDetails invoice={invoice} /> : <p className="empty">{statusMessage()}</p>}
    </AppShell>
  );
}
