"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ROUTES } from "@/constants";
import { api, ApiError, isUnauthorized } from "./client";
import { clearToken, getToken } from "./session";

/**
 * Loads an authenticated GET endpoint, as JSON or with another `load`, such as `apiFile`; redirects to the login page when there is no valid session.
 * `errorStatus` is the HTTP status of a failed request, or null when the API was not reached.
 * `reload` requests the data again, for example after a change; the old data stays shown meanwhile.
 */
export function useApi<T>(path: string, load: (path: string, token: string) => Promise<T> = api) {
  const router = useRouter();
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace(ROUTES.login);
      return;
    }

    // A response that arrives after leaving the page is ignored.
    let active = true;

    function handleData(result: T) {
      if (!active) return;

      setData(result);
      setFailed(false);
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

    const request = load(path, token);
    void request.then(handleData, handleError);

    return () => {
      active = false;
    };
    // reloadCount is not read, but its change starts a new request.
  }, [path, load, router, reloadCount]);

  return { data, failed, errorStatus, reload };
}
