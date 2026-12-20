import { styles } from "./styles";
import type { CardGridProps } from "./types";

export function CardGrid({ children }: CardGridProps) {
  if (!children) {
    return null;
  }

  return <section className={styles.root}>{children}</section>;
}
