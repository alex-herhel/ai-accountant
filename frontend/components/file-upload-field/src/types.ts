export type FileUploadFieldProps = {
  label: string;
  onSelect: (file: File) => void;
  /** File types the picker offers, such as "application/pdf". */
  accept?: string;
  disabled?: boolean;
  error?: string;
};
