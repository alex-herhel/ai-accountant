import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CategoryField } from "../src/category-field";

const meta = {
  component: CategoryField,
  args: {
    label: "Expense category",
    name: "category",
    options: [
      { value: "cloud_hosting", label: "Cloud & hosting" },
      { value: "software", label: "Software" },
      { value: "other", label: "Other" },
    ],
    value: "cloud_hosting",
    onChange: () => {},
  },
} satisfies Meta<typeof CategoryField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Suggested: Story = {
  args: { hint: "Suggested from your earlier invoices of this supplier · 95%" },
};

export const NeedsChoice: Story = {
  args: {
    value: "",
    hint: "Suggested by the model: Software · 40%",
    notes: ["The suggestion is unsure. Choose the category yourself."],
  },
};
