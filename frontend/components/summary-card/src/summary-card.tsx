import { styles } from "./styles";
import type { SummaryCardProps } from "./types";

export function SummaryCard({ label, note, children }: SummaryCardProps) {
  // Zero is a valid value, so only an absent value is rejected.
  const hasValue = children !== null && children !== undefined && children !== "";

  if (!label || !note || !hasValue) {
    return null;
  }

  return (
    <article className={styles.root}>
      <div className={styles.label}>{label}</div>
      <div className={styles.value}>{children}</div>
      <div className={styles.note}>{note}</div>
    </article>
  );
}
