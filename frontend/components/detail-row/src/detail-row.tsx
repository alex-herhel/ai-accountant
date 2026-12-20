import { styles } from "./detail-row.styles";
import type { DetailRowProps } from "./detail-row.types";

export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className={styles.root}>
      <span className={styles.label}>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
