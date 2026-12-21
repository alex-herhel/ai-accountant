"use client";

import { API_ENDPOINTS } from "@/constants";
import { useApi } from "@/lib/api/use-api";
import { NOT_FOUND_STATUSES } from "./constants";
import type { Extraction } from "./types";

/** `extraction` is null until it is loaded; `notFound` means there is no draft to review. */
export function useExtraction(documentId: string) {
  const path = API_ENDPOINTS.extraction(documentId);
  const { data: extraction, failed, errorStatus } = useApi<Extraction>(path);
  const notFound = errorStatus !== null && NOT_FOUND_STATUSES.includes(errorStatus);

  return { extraction, failed, notFound };
}
