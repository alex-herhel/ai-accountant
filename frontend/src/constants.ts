export const API_PREFIX = "/api";

export const API_ENDPOINTS = {
  token: "/auth/token",
  currentUser: "/users/me",
  invoices: "/invoices",
  documents: "/documents",
  uploadDocument: (filename: string) => {
    // The API reads the raw PDF body, so the file name travels in the query.
    const query = new URLSearchParams({ filename });
    return `/documents?${query}`;
  },
  extraction: (documentId: string) => `/documents/${documentId}/extraction`,
  invoice: (id: string) => {
    // The id comes from the address bar, so it must not change the path.
    const encodedId = encodeURIComponent(id);
    return `/invoices/${encodedId}`;
  },
} as const;

export const ROUTES = {
  login: "/login",
  dashboard: "/dashboard",
  invoices: "/invoices",
  documents: "/documents",
} as const;
