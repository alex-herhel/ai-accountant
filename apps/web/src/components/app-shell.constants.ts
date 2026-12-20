import { ROUTES } from "@/constants";

export const NAVIGATION = [
  { label: "Overview", href: ROUTES.dashboard },
  { label: "Invoices", href: ROUTES.invoices },
] as const;
