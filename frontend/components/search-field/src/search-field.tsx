import { styles } from "./search-field.styles";
import type { SearchFieldProps } from "./search-field.types";

export function SearchField({ label, placeholder, value, onChange }: SearchFieldProps) {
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
