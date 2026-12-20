import { BRAND_NAME } from "./brand.constants";
import { styles } from "./brand.styles";
import type { BrandProps } from "./brand.types";

export function Brand({ name = BRAND_NAME }: BrandProps) {
  return (
    <span className={styles.root}>
      <span className={styles.mark}>{name.charAt(0)}</span> {name}
    </span>
  );
}
