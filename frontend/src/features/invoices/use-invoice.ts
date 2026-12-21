"use client";

import { API_ENDPOINTS } from "@/constants";
import { useApi } from "@/lib/api/use-api";
import { INVOICE_NOT_FOUND_STATUSES } from "./constants";
import type { Invoice } from "./types";

/** `invoice` is null until it is loaded; `notFound` means the user has no invoice with this id. */
export function useInvoice(id: string) {
  const path = API_ENDPOINTS.invoice(id);
  const { data: invoice, failed, errorStatus } = useApi<Invoice>(path);
  const notFound = errorStatus !== null && INVOICE_NOT_FOUND_STATUSES.includes(errorStatus);

  return { invoice, failed, notFound };
}
