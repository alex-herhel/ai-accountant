import { Sidebar } from "@ai-accountant/sidebar";
import { Topbar } from "@ai-accountant/topbar";
import { styles } from "./app-shell.styles";
import type { AppShellProps } from "./app-shell.types";

export function AppShell({
  homeHref,
  links,
  activeHref,
  email,
  onSignOut,
  children,
}: AppShellProps) {
  return (
    <div className={styles.root}>
      <Sidebar homeHref={homeHref} links={links} activeHref={activeHref} />

      <main className={styles.main}>
        <Topbar email={email} onSignOut={onSignOut} />
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
