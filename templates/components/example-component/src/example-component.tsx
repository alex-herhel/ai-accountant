import { styles } from "./styles";
import type { ExampleComponentProps } from "./types";

export function ExampleComponent({ children }: ExampleComponentProps) {
  if (!children) {
    return null;
  }

  return <div className={styles.root}>{children}</div>;
}
