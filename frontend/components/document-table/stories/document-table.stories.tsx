import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DocumentTable } from "../src/document-table";

const meta = { component: DocumentTable } satisfies Meta<typeof DocumentTable>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    items: [
      {
        document: {
          id: "1",
          filename: "synthetic-invoice-001.pdf",
          size: "24 KB",
          uploadedAt: "2026-12-21",
          status: "Uploaded",
        },
        action: <button type="button">Extract fields</button>,
      },
      {
        document: {
          id: "2",
          filename: "synthetic-invoice-002.pdf",
          size: "31 KB",
          uploadedAt: "2026-12-20",
          status: "Extracted",
        },
      },
    ],
  },
};

export const Empty: Story = {
  args: { items: [] },
};
