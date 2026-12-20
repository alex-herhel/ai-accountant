import { styles } from "./styles";
import type { StatusBadgeProps } from "./types";

export function StatusBadge({ label }: StatusBadgeProps) {
  if (!label) {
    return null;
  }

  return <span className={styles.root}>{label}</span>;
}
