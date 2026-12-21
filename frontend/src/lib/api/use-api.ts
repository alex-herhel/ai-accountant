"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ROUTES } from "@/constants";
import { api, ApiError, isUnauthorized } from "./client";
import { clearToken, getToken } from "./session";

/**
 * Loads an authenticated GET endpoint; redirects to the login page when there is no valid session.
 * `errorStatus` is the HTTP status of a failed request, or null when the API was not reached.
 */
export function useApi<T>(path: string) {
  const router = useRouter();
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace(ROUTES.login);
      return;
    }

    // A response that arrives after leaving the page is ignored.
    let active = true;

    function handleData(result: T) {
      if (active) setData(result);
    }

    function handleError(error: unknown) {
      if (!active) return;

      if (isUnauthorized(error)) {
        clearToken();
        router.replace(ROUTES.login);
        return;
      }

      setFailed(true);
      if (error instanceof ApiError) setErrorStatus(error.status);
    }

    const request = api<T>(path, token);
    void request.then(handleData, handleError);

    return () => {
      active = false;
    };
  }, [path, router]);

  return { data, failed, errorStatus };
}
