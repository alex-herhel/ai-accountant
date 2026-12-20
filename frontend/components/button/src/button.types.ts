import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "text";

export type ButtonProps = {
  children: ReactNode;
  type?: "button" | "submit";
  variant?: ButtonVariant;
  fullWidth?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};
