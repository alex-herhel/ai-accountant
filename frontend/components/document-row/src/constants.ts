import type { DocumentRowData } from "./types";

export const REQUIRED_FIELDS: (keyof DocumentRowData)[] = [
  "id",
  "filename",
  "size",
  "uploadedAt",
  "status",
];
