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
