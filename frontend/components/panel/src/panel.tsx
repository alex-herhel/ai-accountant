import { styles } from "./panel.styles";
import type { PanelProps } from "./panel.types";

export function Panel({ title, aside, children }: PanelProps) {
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
