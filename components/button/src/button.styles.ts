import type { ButtonVariant } from "./button.types";

export const buttonStyles: Record<ButtonVariant, string> = {
  primary: "cursor-pointer rounded-control bg-green px-3.75 py-2.75 text-sm font-strong text-white",
  text: "cursor-pointer p-2 text-ink-soft",
};

export const FULL_WIDTH_STYLE = "w-full";
