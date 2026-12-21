import { Link } from "@ai-accountant/link";
import { NOTE, TITLE } from "./constants";
import { styles } from "./styles";
import type { WarningItem, WarningListProps } from "./types";

function isComplete(warning: WarningItem | null) {
  return Boolean(warning?.id && warning.message);
}

export function WarningList({ warnings }: WarningListProps) {
  if (!Array.isArray(warnings)) {
    return null;
  }

  // Without warnings there is nothing to look at, so the section is left out.
  const presentWarnings = warnings.filter(isComplete);
  if (presentWarnings.length === 0) {
    return null;
  }

  return (
    <section className={styles.root} aria-label={TITLE}>
      <h2 className={styles.title}>{TITLE}</h2>
      <p className={styles.note}>{NOTE}</p>

      <ul className={styles.list}>
        {presentWarnings.map((warning) => (
          <li key={warning.id}>
            {warning.message}
            {warning.links?.length ? (
              <div className={styles.links}>
                {warning.links.map((link) => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
