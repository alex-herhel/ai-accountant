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
  // Ids can come from the address bar, so they must not change the path.
  extraction: (documentId: string) => {
    const encodedId = encodeURIComponent(documentId);
    return `/documents/${encodedId}/extraction`;
  },
  confirmDraft: (documentId: string) => {
    const encodedId = encodeURIComponent(documentId);
    return `/documents/${encodedId}/invoice`;
  },
  documentContent: (documentId: string) => {
    const encodedId = encodeURIComponent(documentId);
    return `/documents/${encodedId}/content`;
  },
  invoice: (id: string) => {
    const encodedId = encodeURIComponent(id);
    return `/invoices/${encodedId}`;
  },
} as const;

export const ROUTES = {
  login: "/login",
  dashboard: "/dashboard",
  invoices: "/invoices",
  documents: "/documents",
  documentReview: (documentId: string) => `/documents/${documentId}/review`,
} as const;
