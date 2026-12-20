import { buttonStyles, FULL_WIDTH_STYLE } from "./styles";
import type { ButtonProps } from "./types";

export function Button({
  children,
  type = "button",
  variant = "primary",
  fullWidth = false,
  disabled = false,
  onClick,
}: ButtonProps) {
  if (!children) {
    return null;
  }

  const widthStyle = fullWidth ? FULL_WIDTH_STYLE : "";

  return (
    <button
      className={`${buttonStyles[variant]} ${widthStyle}`}
      type={type}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
