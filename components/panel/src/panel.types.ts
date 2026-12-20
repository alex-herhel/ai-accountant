import type { ReactNode } from "react";

export type PanelProps = {
  title: string;
  /** Shown at the right side of the header. */
  aside?: ReactNode;
  children: ReactNode;
};
