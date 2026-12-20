import { styles } from "./card-grid.styles";
import type { CardGridProps } from "./card-grid.types";

export function CardGrid({ children }: CardGridProps) {
  return <section className={styles.root}>{children}</section>;
}
