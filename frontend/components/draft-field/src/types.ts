export type DraftFieldProps = {
  label: string;
  name: string;
  /** Empty when the model found no value. */
  value: string;
  onChange: (value: string) => void;
  /** Problems with the value, such as an ambiguous reading or a failed check. */
  notes?: string[];
};
