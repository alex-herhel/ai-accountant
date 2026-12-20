"use client";

import { type FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { API_ENDPOINTS, ROUTES } from "@/constants";
import { api, isUnauthorized } from "@/lib/api";
import { saveToken } from "@/lib/session";
import { INVALID_CREDENTIALS_MESSAGE, SIGN_IN_FAILED_MESSAGE } from "./constants";
import type { TokenResponse } from "./types";

export default function LoginPage() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    setError("");
    setSubmitting(true);

    try {
      const { access_token } = await api<TokenResponse>(API_ENDPOINTS.token, undefined, {
        method: "POST",
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });

      saveToken(access_token);
      router.push(ROUTES.dashboard);
    } catch (cause) {
      setError(isUnauthorized(cause) ? INVALID_CREDENTIALS_MESSAGE : SIGN_IN_FAILED_MESSAGE);
      setSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="brand">
          <span className="brand-mark">A</span> AI Accountant
        </div>

        <span className="eyebrow">Welcome back</span>
        <h1>Sign in</h1>
        <p className="sub">Access your finance workspace.</p>

        <form method="post" onSubmit={handleSubmit}>
          <label className="field">
            Email
            <input name="email" type="email" autoComplete="username" required />
          </label>

          <label className="field">
            Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button className="button" style={{ width: "100%" }} disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
