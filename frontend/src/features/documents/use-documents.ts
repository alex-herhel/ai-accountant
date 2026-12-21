"use client";

import { API_ENDPOINTS } from "@/constants";
import { useApi } from "@/lib/api/use-api";
import { DOCUMENTS_LOAD_ERROR_MESSAGE, DOCUMENTS_LOADING_MESSAGE } from "./constants";
import type { InvoiceDocument } from "./types";

/** `documents` is null until they are loaded; `statusMessage` explains why; `reload` loads them again. */
export function useDocuments() {
  const { data: documents, failed, reload } = useApi<InvoiceDocument[]>(API_ENDPOINTS.documents);
  const statusMessage = failed ? DOCUMENTS_LOAD_ERROR_MESSAGE : DOCUMENTS_LOADING_MESSAGE;

  return { documents, statusMessage, reload };
}
