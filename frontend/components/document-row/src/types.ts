import type { ReactNode } from "react";

/** Values are already formatted for display. */
export type DocumentRowData = {
  id: string;
  filename: string;
  size: string;
  uploadedAt: string;
  status: string;
};

export type DocumentRowProps = {
  document: DocumentRowData;
  /** What the user can do next with the document, such as a button or a link. */
  action?: ReactNode;
};
