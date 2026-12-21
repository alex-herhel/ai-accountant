"use client";

import { useEffect } from "react";
import { API_ENDPOINTS } from "@/constants";
import { apiFile } from "@/lib/api/client";
import { useApi } from "@/lib/api/use-api";

async function loadPdfUrl(path: string, token: string) {
  const file = await apiFile(path, token);
  return URL.createObjectURL(file);
}

/**
 * The PDF needs the session token, so a plain link cannot open it: the file is loaded
 * and shown through a temporary browser address. `pdfUrl` is null until it is ready.
 */
export function useDocumentPdf(documentId: string) {
  const path = API_ENDPOINTS.documentContent(documentId);
  const { data: pdfUrl, failed } = useApi<string>(path, loadPdfUrl);

  // The address keeps the file in memory until it is released.
  useEffect(() => {
    if (!pdfUrl) return;
    return () => URL.revokeObjectURL(pdfUrl);
  }, [pdfUrl]);

  return { pdfUrl, failed };
}
