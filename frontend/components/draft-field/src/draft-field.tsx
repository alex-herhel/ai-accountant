import { useId } from "react";
import { styles } from "./styles";
import type { DraftFieldProps } from "./types";

export function DraftField({ label, name, value, onChange, notes = [] }: DraftFieldProps) {
  const inputId = useId();
  const notesId = useId();

  if (!label || !name || typeof onChange !== "function") {
    return null;
  }

  // A check and the model can report the same problem; it is shown once.
  const presentNotes = notes.filter(Boolean);
  const uniqueNotes = [...new Set(presentNotes)];
  const isFlagged = uniqueNotes.length > 0;

  return (
    <div className={styles.root}>
      <label htmlFor={inputId}>{label}</label>
      <input
        id={inputId}
        className={isFlagged ? styles.flaggedInput : styles.input}
        name={name}
        value={value ?? ""}
        aria-invalid={isFlagged}
        aria-describedby={isFlagged ? notesId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />

      {isFlagged && (
        <ul id={notesId} className={styles.notes}>
          {uniqueNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
