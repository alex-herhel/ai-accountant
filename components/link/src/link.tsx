import NextLink from "next/link";
import { styles } from "./link.styles";
import type { LinkProps } from "./link.types";

export function Link({ children, href, variant = "accent" }: LinkProps) {
  return (
    <NextLink className={styles[variant]} href={href}>
      {children}
    </NextLink>
  );
}
