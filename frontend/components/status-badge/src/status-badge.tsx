import { styles } from "./status-badge.styles";
import type { StatusBadgeProps } from "./status-badge.types";

export function StatusBadge({ label }: StatusBadgeProps) {
  return <span className={styles.root}>{label}</span>;
}
