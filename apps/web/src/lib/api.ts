import { API_PREFIX } from "@/constants";
import { UNAUTHORIZED_STATUS } from "@/lib/api.constants";

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request failed (${status})`);
    this.name = "ApiError";
  }
}

export function isUnauthorized(error: unknown) {
  return error instanceof ApiError && error.status === UNAUTHORIZED_STATUS;
}

// Next.js proxies /api/* to the backend; see next.config.ts.
export async function api<T>(path: string, token?: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_PREFIX}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  return response.json() as Promise<T>;
}
