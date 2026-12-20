"use client";

import type { Credentials } from "@ai-accountant/login-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { API_ENDPOINTS, ROUTES } from "@/constants";
import { api, isUnauthorized } from "@/lib/api/client";
import { saveToken } from "@/lib/api/session";
import { INVALID_CREDENTIALS_MESSAGE, SIGN_IN_FAILED_MESSAGE } from "./constants";
import type { TokenResponse } from "./types";

async function requestToken(credentials: Credentials) {
  const body = JSON.stringify(credentials);
  const response = await api<TokenResponse>(API_ENDPOINTS.token, undefined, {
    method: "POST",
    body,
  });

  return response.access_token;
}

export function useSignIn() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function signIn(credentials: Credentials) {
    setError("");
    setSubmitting(true);

    try {
      const token = await requestToken(credentials);
      saveToken(token);
      router.push(ROUTES.dashboard);
    } catch (cause) {
      const message = isUnauthorized(cause) ? INVALID_CREDENTIALS_MESSAGE : SIGN_IN_FAILED_MESSAGE;
      setError(message);
      setSubmitting(false);
    }
  }

  return { error, submitting, signIn };
}
