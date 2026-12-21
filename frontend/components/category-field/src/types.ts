export type CategoryOption = {
  value: string;
  label: string;
};

export type CategoryFieldProps = {
  label: string;
  name: string;
  options: CategoryOption[];
  /** Empty until a category is chosen. */
  value: string;
  onChange: (value: string) => void;
  /** Where the suggestion came from and how sure it is, already formatted. */
  hint?: string;
  /** Reasons to choose the category by hand, such as a low confidence. */
  notes?: string[];
};
