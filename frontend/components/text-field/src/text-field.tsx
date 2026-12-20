import { styles } from "./text-field.styles";
import type { TextFieldProps } from "./text-field.types";

export function TextField({ label, name, type = "text", autoComplete, required }: TextFieldProps) {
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
