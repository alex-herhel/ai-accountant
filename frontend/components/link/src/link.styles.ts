import { buttonStyles } from "@ai-accountant/button";
import type { LinkVariant } from "./link.types";

export const styles: Record<LinkVariant, string> = {
  button: buttonStyles.primary,
  accent: "text-sm text-green",
  muted: "text-md text-muted",
};
