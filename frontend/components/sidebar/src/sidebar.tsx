import { Brand } from "@ai-accountant/brand";
import Link from "next/link";
import { LATER_ITEMS, LATER_TITLE, WORKSPACE_TITLE } from "./constants";
import { styles } from "./styles";
import type { NavigationLink, SidebarProps } from "./types";

function isComplete(link: NavigationLink | null) {
  return Boolean(link?.label && link.href);
}

export function Sidebar({ homeHref, links, activeHref }: SidebarProps) {
  if (!homeHref || !Array.isArray(links)) {
    return null;
  }

  const completeLinks = links.filter(isComplete);

  return (
    <aside className={styles.root}>
      <Link className={styles.brand} href={homeHref}>
        <Brand />
      </Link>

      <div className={styles.sectionTitle}>{WORKSPACE_TITLE}</div>
      {completeLinks.map(({ label, href }) => (
        <Link
          key={href}
          className={href === activeHref ? styles.activeLink : styles.link}
          href={href}
        >
          {label}
        </Link>
      ))}

      <div className={styles.laterSection}>
        <div className={styles.sectionTitle}>{LATER_TITLE}</div>
        {LATER_ITEMS.map((label) => (
          <span key={label} className={styles.link}>
            {label}
          </span>
        ))}
      </div>
    </aside>
  );
}
