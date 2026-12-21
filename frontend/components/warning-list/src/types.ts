export type WarningLink = {
  label: string;
  href: string;
};

/** Values are already formatted for display. */
export type WarningItem = {
  /** Unique within the list, for example the check code. */
  id: string;
  message: string;
  /** Records that support the warning, such as a possible duplicate. */
  links?: WarningLink[];
};

export type WarningListProps = {
  warnings: WarningItem[];
};
