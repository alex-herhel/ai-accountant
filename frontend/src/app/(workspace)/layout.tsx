"use client";

import { AppShell } from "@ai-accountant/app-shell";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ROUTES } from "@/constants";
import { useAccount } from "@/features/auth/use-account";
import { WORKSPACE_LINKS } from "./constants";

/** Shared by all pages that need a signed-in user; the folder name is not a part of the address. */
export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { email, signOut } = useAccount();
  const activeLink = WORKSPACE_LINKS.find((link) => pathname.startsWith(link.href));

  return (
    <AppShell
      homeHref={ROUTES.dashboard}
      links={WORKSPACE_LINKS}
      activeHref={activeLink?.href}
      email={email}
      onSignOut={signOut}
    >
      {children}
    </AppShell>
  );
}
