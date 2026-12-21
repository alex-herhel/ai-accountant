"use client";

import { EmptyState } from "@ai-accountant/empty-state";
import { InvoiceDetails } from "@ai-accountant/invoice-details";
import { Link } from "@ai-accountant/link";
import { useParams } from "next/navigation";
import { ROUTES } from "@/constants";
import { buildInvoiceDetails } from "@/features/invoices/build-invoice-details";
import { useInvoice } from "@/features/invoices/use-invoice";
import {
  BACK_LABEL,
  INVOICE_LOAD_ERROR_MESSAGE,
  INVOICE_LOADING_MESSAGE,
  INVOICE_NOT_FOUND_MESSAGE,
} from "./constants";

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { invoice, failed, notFound } = useInvoice(id);
  const details = invoice && buildInvoiceDetails(invoice);

  function getStatusMessage() {
    if (notFound) return INVOICE_NOT_FOUND_MESSAGE;
    if (failed) return INVOICE_LOAD_ERROR_MESSAGE;
    return INVOICE_LOADING_MESSAGE;
  }

  const statusMessage = getStatusMessage();

  return (
    <>
      <p>
        <Link href={ROUTES.invoices} variant="muted">
          {BACK_LABEL}
        </Link>
      </p>

      {details ? <InvoiceDetails invoice={details} /> : <EmptyState message={statusMessage} />}
    </>
  );
}
