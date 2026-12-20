import type { ReactNode } from "react";

export type LinkVariant = "button" | "accent" | "muted";

export type LinkProps = {
  children: ReactNode;
  href: string;
  variant?: LinkVariant;
};
