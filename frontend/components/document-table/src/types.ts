import type { DocumentRowData } from "@ai-accountant/document-row";
import type { ReactNode } from "react";

export type DocumentTableItem = {
  document: DocumentRowData;
  action?: ReactNode;
};

export type DocumentTableProps = {
  items: DocumentTableItem[];
  emptyMessage?: string;
};
