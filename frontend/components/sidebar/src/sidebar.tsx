import { Brand } from "@ai-accountant/brand";
import Link from "next/link";
import { LATER_ITEMS, LATER_TITLE, WORKSPACE_TITLE } from "./sidebar.constants";
import { styles } from "./sidebar.styles";
import type { SidebarProps } from "./sidebar.types";

export function Sidebar({ homeHref, links, activeHref }: SidebarProps) {
  return (
    <aside className={styles.root}>
      <Link className={styles.brand} href={homeHref}>
        <Brand />
      </Link>

      <div className={styles.sectionTitle}>{WORKSPACE_TITLE}</div>
      {links.map(({ label, href }) => (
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
