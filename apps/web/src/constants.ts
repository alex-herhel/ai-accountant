export const API_PREFIX = "/api";

export const API_ENDPOINTS = {
  token: "/auth/token",
  currentUser: "/users/me",
  invoices: "/invoices",
} as const;

export const ROUTES = {
  login: "/login",
  dashboard: "/dashboard",
  invoices: "/invoices",
} as const;

export const EMPTY_VALUE = "—";

export const INVOICES_LOADING_MESSAGE = "Loading invoices…";
export const INVOICES_LOAD_ERROR_MESSAGE = "Could not load invoices. Check the API connection.";
