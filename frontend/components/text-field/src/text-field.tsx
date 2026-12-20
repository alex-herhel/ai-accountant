import { styles } from "./styles";
import type { TextFieldProps } from "./types";

export function TextField({ label, name, type = "text", autoComplete, required }: TextFieldProps) {
  if (!label || !name) {
    return null;
  }

  return (
    <label className={styles.root}>
      {label}
      <input
        className={styles.input}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
      />
    </label>
  );
}
