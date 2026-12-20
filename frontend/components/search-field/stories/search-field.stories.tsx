import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SearchField } from "../src/search-field";

const meta = { component: SearchField } satisfies Meta<typeof SearchField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: "Search invoices",
    placeholder: "Search supplier or invoice number",
    value: "",
    onChange: () => {},
  },
};
