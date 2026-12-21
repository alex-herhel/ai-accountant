import { useId } from "react";
import { PLACEHOLDER } from "./constants";
import { styles } from "./styles";
import type { CategoryOption, CategoryFieldProps } from "./types";

function isComplete(option: CategoryOption | null) {
  return Boolean(option?.value && option.label);
}

export function CategoryField({
  label,
  name,
  options,
  value,
  onChange,
  hint,
  notes = [],
}: CategoryFieldProps) {
  const selectId = useId();
  const detailsId = useId();

  if (!label || !name || !Array.isArray(options) || typeof onChange !== "function") {
    return null;
  }

  const presentOptions = options.filter(isComplete);
  if (presentOptions.length === 0) {
    return null;
  }

  const presentNotes = notes.filter(Boolean);
  const isFlagged = presentNotes.length > 0;
  const hasDetails = Boolean(hint) || isFlagged;

  return (
    <div className={styles.root}>
      <label htmlFor={selectId}>{label}</label>
      <select
        id={selectId}
        className={isFlagged ? styles.flaggedSelect : styles.select}
        name={name}
        value={value ?? ""}
        aria-invalid={isFlagged}
        aria-describedby={hasDetails ? detailsId : undefined}
        onChange={(event) => onChange(event.target.value)}
      >
        {/* Lets the field start without a choice, so a doubtful suggestion is not preselected. */}
        <option value="" disabled>
          {PLACEHOLDER}
        </option>
        {presentOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {hasDetails && (
        <div id={detailsId}>
          {hint && <p className={styles.hint}>{hint}</p>}
          {isFlagged && (
            <ul className={styles.notes}>
              {presentNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
