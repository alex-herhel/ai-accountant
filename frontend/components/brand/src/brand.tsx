import { BRAND_NAME } from "./constants";
import { styles } from "./styles";
import type { BrandProps } from "./types";

export function Brand({ name = BRAND_NAME }: BrandProps) {
  if (!name) {
    return null;
  }

  return (
    <span className={styles.root}>
      <span className={styles.mark}>{name.charAt(0)}</span> {name}
    </span>
  );
}
