import type { ReactNode } from "react";
import type { NAVIGATION } from "@/components/app-shell.constants";

export type AppShellProps = {
  active: (typeof NAVIGATION)[number]["label"];
  children: ReactNode;
};

export type SidebarProps = Pick<AppShellProps, "active">;
