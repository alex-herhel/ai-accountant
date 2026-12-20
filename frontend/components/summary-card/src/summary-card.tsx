import { styles } from "./summary-card.styles";
import type { SummaryCardProps } from "./summary-card.types";

export function SummaryCard({ label, note, children }: SummaryCardProps) {
  return (
    <article className={styles.root}>
      <div className={styles.label}>{label}</div>
      <div className={styles.value}>{children}</div>
      <div className={styles.note}>{note}</div>
    </article>
  );
}
