import NextLink from "next/link";
import { styles } from "./styles";
import type { LinkProps } from "./types";

export function Link({ children, href, variant = "accent" }: LinkProps) {
  if (!children || !href) {
    return null;
  }

  return (
    <NextLink className={styles[variant]} href={href}>
      {children}
    </NextLink>
  );
}
