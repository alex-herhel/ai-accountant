import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DocumentRow } from "../src/document-row";

const meta = {
  component: DocumentRow,
  decorators: [
    (StoryRow) => (
      <table>
        <tbody>
          <StoryRow />
        </tbody>
      </table>
    ),
  ],
} satisfies Meta<typeof DocumentRow>;

export default meta;

type Story = StoryObj<typeof meta>;

const DOCUMENT = {
  id: "1",
  filename: "synthetic-invoice.pdf",
  size: "24 KB",
  uploadedAt: "2026-12-21",
  status: "Uploaded",
};

export const WithAction: Story = {
  args: {
    document: DOCUMENT,
    action: <button type="button">Extract fields</button>,
  },
};

export const WithoutAction: Story = {
  args: {
    document: { ...DOCUMENT, status: "Extracted" },
  },
};
