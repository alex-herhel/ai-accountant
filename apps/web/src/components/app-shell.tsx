"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { NAVIGATION } from "@/components/app-shell.constants";
import type { AppShellProps, SidebarProps } from "@/components/app-shell.types";
import { API_ENDPOINTS, ROUTES } from "@/constants";
import { useApi } from "@/hooks/use-api";
import { clearToken } from "@/lib/session";
import type { User } from "@/types";

function Sidebar({ active }: SidebarProps) {
  return (
    <aside className="sidebar">
      <Link className="brand" href={ROUTES.dashboard}>
        <span className="brand-mark">A</span> AI Accountant
      </Link>

      <div className="nav-label">Workspace</div>

      {NAVIGATION.map(({ label, href }) => (
        <Link key={href} className={label === active ? "nav-link active" : "nav-link"} href={href}>
          {label}
        </Link>
      ))}

      <div className="nav-label" style={{ marginTop: 26 }}>
        Coming later
      </div>

      <span className="nav-link">Approvals</span>
    </aside>
  );
}

function Topbar() {
  const router = useRouter();
  const { data: user } = useApi<User>(API_ENDPOINTS.currentUser);

  function signOut() {
    clearToken();
    router.push(ROUTES.login);
  }

  return (
    <header className="topbar">
      <small>Financial workspace</small>

      <div className="profile">
        {user && (
          <>
            <span className="avatar">{user.email.charAt(0).toUpperCase()}</span>
            <span>{user.email}</span>
          </>
        )}

        <button className="sign-out" type="button" onClick={signOut}>
          Sign out
        </button>
      </div>
    </header>
  );
}

export function AppShell({ active, children }: AppShellProps) {
  return (
    <div className="layout">
      <Sidebar active={active} />

      <main className="main">
        <Topbar />

        <div className="content">{children}</div>
      </main>
    </div>
  );
}
