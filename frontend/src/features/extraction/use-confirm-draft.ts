"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { API_ENDPOINTS, ROUTES } from "@/constants";
import type { Invoice } from "@/features/invoices/types";
import { api, ApiError, isUnauthorized } from "@/lib/api/client";
import { clearToken, getToken } from "@/lib/api/session";
import { CONFIRM_ERROR_MESSAGES, CONFIRM_FAILED_MESSAGE } from "./constants";
import type { DraftValues } from "./types";

function getConfirmErrorMessage(cause: unknown) {
  if (!(cause instanceof ApiError)) return CONFIRM_FAILED_MESSAGE;
  return CONFIRM_ERROR_MESSAGES[cause.status] ?? CONFIRM_FAILED_MESSAGE;
}

function sendConfirmation(documentId: string, values: DraftValues, token: string) {
  const path = API_ENDPOINTS.confirmDraft(documentId);
  const body = JSON.stringify(values);
  return api<Invoice>(path, token, { method: "POST", body });
}

/**
 * Creates the invoice from the fields the user reviewed and opens it.
 * The API checks every value again; this is the user's explicit approval of the draft.
 */
export function useConfirmDraft(documentId: string) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  function handleError(cause: unknown) {
    setConfirming(false);
    if (isUnauthorized(cause)) {
      clearToken();
      router.replace(ROUTES.login);
      return;
    }

    const message = getConfirmErrorMessage(cause);
    setError(message);
  }

  async function confirm(values: DraftValues) {
    const token = getToken();
    if (!token) {
      router.replace(ROUTES.login);
      return;
    }

    setError("");
    setConfirming(true);
    try {
      const invoice = await sendConfirmation(documentId, values, token);
      // The button stays disabled while the invoice page opens, so it cannot be sent twice.
      router.push(`${ROUTES.invoices}/${invoice.id}`);
    } catch (cause) {
      handleError(cause);
    }
  }

  return { confirm, confirming, error };
}
