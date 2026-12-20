import { styles } from "./styles";
import type { EmptyStateProps } from "./types";

export function EmptyState({ message }: EmptyStateProps) {
  if (!message) {
    return null;
  }

  return <p className={styles.root}>{message}</p>;
}
