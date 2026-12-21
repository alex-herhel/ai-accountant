import { CATEGORY_OPTIONS } from "@/features/extraction/constants";
import { UNCATEGORIZED_LABEL } from "./constants";

/** The label of a category; an unknown or missing one is shown as uncategorized. */
export function formatCategory(category: string | null) {
  const option = CATEGORY_OPTIONS.find(({ value }) => value === category);
  return option?.label ?? UNCATEGORIZED_LABEL;
}
