import { styles } from "./styles";
import type { SearchFieldProps } from "./types";

export function SearchField({ label, placeholder, value, onChange }: SearchFieldProps) {
  if (!label || !placeholder || typeof value !== "string" || !onChange) {
    return null;
  }

  return (
    <div className={styles.root}>
      <input
        className={styles.input}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
