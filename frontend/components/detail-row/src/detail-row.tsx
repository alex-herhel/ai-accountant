import { styles } from "./styles";
import type { DetailRowProps } from "./types";

export function DetailRow({ label, value }: DetailRowProps) {
  if (!label || !value) {
    return null;
  }

  return (
    <div className={styles.root}>
      <span className={styles.label}>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
