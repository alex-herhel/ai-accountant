import { API_PREFIX } from "@/constants";
import { UNAUTHORIZED_STATUS } from "./constants";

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
async function request(path: string, token?: string, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  // A file upload names its own type; everything else is JSON.
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_PREFIX}${path}`, { ...init, headers });

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  return response;
}

export async function api<T>(path: string, token?: string, init?: RequestInit): Promise<T> {
  const response = await request(path, token, init);
  return response.json();
}

/** Loads a file, such as an uploaded PDF, that needs the session token. */
export async function apiFile(path: string, token: string): Promise<Blob> {
  const response = await request(path, token);
  return response.blob();
}
