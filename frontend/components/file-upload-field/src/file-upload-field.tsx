"use client";

import { type ChangeEvent, useState } from "react";
import { styles } from "./styles";
import type { FileUploadFieldProps } from "./types";

export function FileUploadField({
  label,
  onSelect,
  accept,
  disabled = false,
  error,
}: FileUploadFieldProps) {
  const [fileName, setFileName] = useState("");

  if (!label || typeof onSelect !== "function") {
    return null;
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Clearing the input lets the user pick the same file again after an error.
    event.target.value = "";
    if (!file) return;

    setFileName(file.name);
    onSelect(file);
  }

  return (
    <div className={styles.root}>
      <label className={disabled ? styles.disabledButton : styles.button}>
        {label}
        <input
          className={styles.input}
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={handleChange}
        />
      </label>

      {fileName && <span className={styles.fileName}>{fileName}</span>}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
