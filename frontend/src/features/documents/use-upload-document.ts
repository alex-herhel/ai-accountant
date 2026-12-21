"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { API_ENDPOINTS, ROUTES } from "@/constants";
import { api, ApiError, isUnauthorized } from "@/lib/api/client";
import { clearToken, getToken } from "@/lib/api/session";
import {
  MAX_DOCUMENT_BYTES,
  PDF_MEDIA_TYPE,
  TOO_LARGE_MESSAGE,
  UPLOAD_ERROR_MESSAGES,
  UPLOAD_FAILED_MESSAGE,
} from "./constants";
import type { InvoiceDocument } from "./types";

function sendDocument(file: File, token: string) {
  const path = API_ENDPOINTS.uploadDocument(file.name);
  const headers = { "Content-Type": PDF_MEDIA_TYPE };
  return api<InvoiceDocument>(path, token, { method: "POST", headers, body: file });
}

function getUploadErrorMessage(cause: unknown) {
  if (!(cause instanceof ApiError)) return UPLOAD_FAILED_MESSAGE;
  return UPLOAD_ERROR_MESSAGES[cause.status] ?? UPLOAD_FAILED_MESSAGE;
}

/** Uploads one PDF and calls `onUploaded` after the API saved it. */
export function useUploadDocument(onUploaded: () => void) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function handleError(cause: unknown) {
    if (isUnauthorized(cause)) {
      clearToken();
      router.replace(ROUTES.login);
      return;
    }

    const message = getUploadErrorMessage(cause);
    setError(message);
  }

  async function upload(file: File) {
    const token = getToken();
    if (!token) {
      router.replace(ROUTES.login);
      return;
    }

    if (file.size > MAX_DOCUMENT_BYTES) {
      setError(TOO_LARGE_MESSAGE);
      return;
    }

    setError("");
    setUploading(true);
    try {
      await sendDocument(file, token);
      onUploaded();
    } catch (cause) {
      handleError(cause);
    } finally {
      setUploading(false);
    }
  }

  return { upload, uploading, error };
}
