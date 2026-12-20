import type { ReactNode } from "react";

export type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  /** Shown at the right side, for example a link. */
  action?: ReactNode;
};
