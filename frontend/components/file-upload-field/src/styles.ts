const button =
  "cursor-pointer rounded-control bg-green px-3.75 py-2.75 text-sm font-strong text-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-green";

export const styles = {
  root: "flex flex-wrap items-center gap-3",
  button,
  disabledButton: `${button} cursor-not-allowed opacity-60`,
  // The real input stays focusable for the keyboard but is drawn as the button around it.
  input: "sr-only",
  fileName: "text-sm text-ink-soft break-all",
  error: "w-full text-sm text-error",
};
