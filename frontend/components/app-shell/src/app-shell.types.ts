import type { SidebarProps } from "@ai-accountant/sidebar";
import type { TopbarProps } from "@ai-accountant/topbar";
import type { ReactNode } from "react";

export type AppShellProps = SidebarProps &
  TopbarProps & {
    children: ReactNode;
  };
