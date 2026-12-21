import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DraftField } from "../src/draft-field";

const meta = {
  component: DraftField,
  args: { label: "Total", name: "total", value: "1190.00", onChange: () => {} },
} satisfies Meta<typeof DraftField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Missing: Story = {
  args: { value: "", notes: ["The model found no value."] },
};

export const Flagged: Story = {
  args: { notes: ["The value is ambiguous.", "Total does not equal subtotal plus tax."] },
};
