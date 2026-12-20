import { styles } from "./styles";
import type { PanelProps } from "./types";

export function Panel({ title, aside, children }: PanelProps) {
  if (!title || !children) {
    return null;
  }

  return (
    <section className={styles.root}>
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        {aside && <span className={styles.aside}>{aside}</span>}
      </div>

      {children}
    </section>
  );
}
