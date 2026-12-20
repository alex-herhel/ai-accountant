"use client";

import { useRouter } from "next/navigation";
import { API_ENDPOINTS, ROUTES } from "@/constants";
import { clearToken } from "@/lib/api/session";
import { useApi } from "@/lib/api/use-api";
import type { User } from "./types";

export function useAccount() {
  const router = useRouter();
  const { data: user } = useApi<User>(API_ENDPOINTS.currentUser);

  function signOut() {
    clearToken();
    router.push(ROUTES.login);
  }

  return { email: user?.email, signOut };
}
