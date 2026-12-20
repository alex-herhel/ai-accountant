import { styles } from "./empty-state.styles";
import type { EmptyStateProps } from "./empty-state.types";

export function EmptyState({ message }: EmptyStateProps) {
  return <p className={styles.root}>{message}</p>;
}
