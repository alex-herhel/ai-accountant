import { buttonStyles, FULL_WIDTH_STYLE } from "./button.styles";
import type { ButtonProps } from "./button.types";

export function Button({
  children,
  type = "button",
  variant = "primary",
  fullWidth = false,
  disabled = false,
  onClick,
}: ButtonProps) {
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
