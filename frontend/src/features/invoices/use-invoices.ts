"use client";

import { API_ENDPOINTS } from "@/constants";
import { useApi } from "@/lib/api/use-api";
import { INVOICES_LOAD_ERROR_MESSAGE, INVOICES_LOADING_MESSAGE } from "./constants";
import type { Invoice } from "./types";

/** `invoices` is null until they are loaded; `statusMessage` explains why. */
export function useInvoices() {
  const { data: invoices, failed } = useApi<Invoice[]>(API_ENDPOINTS.invoices);
  const statusMessage = failed ? INVOICES_LOAD_ERROR_MESSAGE : INVOICES_LOADING_MESSAGE;

  return { invoices, failed, statusMessage };
}
