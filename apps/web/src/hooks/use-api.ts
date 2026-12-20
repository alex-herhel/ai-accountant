"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants";
import { api, isUnauthorized } from "@/lib/api";
import { clearToken, getToken } from "@/lib/session";

/** Loads an authenticated GET endpoint; redirects to the login page when there is no valid session. */
export function useApi<T>(path: string) {
  const router = useRouter();

  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const token = getToken();

    if (!token) {
      router.replace(ROUTES.login);
      return;
    }

    let active = true;

    async function load(accessToken: string) {
      try {
        const result = await api<T>(path, accessToken);

        if (active) setData(result);
      } catch (error) {
        if (!active) return;

        if (isUnauthorized(error)) {
          clearToken();
          router.replace(ROUTES.login);
          return;
        }

        setFailed(true);
      }
    }

    void load(token);

    return () => {
      active = false;
    };
  }, [path, router]);

  return { data, failed };
}
