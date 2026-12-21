"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { API_ENDPOINTS, ROUTES } from "@/constants";
import { api, ApiError, isUnauthorized } from "@/lib/api/client";
import { clearToken, getToken } from "@/lib/api/session";
import { EXTRACTION_ERROR_MESSAGES, EXTRACTION_FAILED_MESSAGE } from "./constants";

function getExtractionErrorMessage(cause: unknown) {
  if (!(cause instanceof ApiError)) return EXTRACTION_FAILED_MESSAGE;
  return EXTRACTION_ERROR_MESSAGES[cause.status] ?? EXTRACTION_FAILED_MESSAGE;
}

/**
 * Asks the API to read the fields of one document and calls `onExtracted` afterwards.
 * `extractingId` is the document being read, so that only one paid request runs at a time.
 */
export function useStartExtraction(onExtracted: () => void) {
  const router = useRouter();
  const [extractingId, setExtractingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  function handleError(cause: unknown) {
    if (isUnauthorized(cause)) {
      clearToken();
      router.replace(ROUTES.login);
      return;
    }

    const message = getExtractionErrorMessage(cause);
    setError(message);
  }

  async function extract(documentId: string) {
    const token = getToken();
    if (!token) {
      router.replace(ROUTES.login);
      return;
    }

    setError("");
    setExtractingId(documentId);
    try {
      const path = API_ENDPOINTS.extraction(documentId);
      await api(path, token, { method: "POST" });
      onExtracted();
    } catch (cause) {
      handleError(cause);
    } finally {
      setExtractingId(null);
    }
  }

  return { extract, extractingId, error };
}
