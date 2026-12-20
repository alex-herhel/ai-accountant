import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SummaryCard } from "../src/summary-card";

const meta = { component: SummaryCard } satisfies Meta<typeof SummaryCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Invoices tracked", note: "All invoices in your workspace", children: 6 },
};
