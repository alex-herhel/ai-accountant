import { Sidebar } from "@ai-accountant/sidebar";
import { Topbar } from "@ai-accountant/topbar";
import { styles } from "./styles";
import type { AppShellProps } from "./types";

export function AppShell({
  homeHref,
  links,
  activeHref,
  email,
  onSignOut,
  children,
}: AppShellProps) {
  if (!children) {
    return null;
  }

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
