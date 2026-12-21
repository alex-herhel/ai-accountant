import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FileUploadField } from "../src/file-upload-field";

const meta = {
  component: FileUploadField,
  args: { label: "Upload PDF", accept: "application/pdf", onSelect: () => {} },
} satisfies Meta<typeof FileUploadField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true, label: "Uploading…" },
};

export const WithError: Story = {
  args: { error: "The file is not a PDF." },
};
