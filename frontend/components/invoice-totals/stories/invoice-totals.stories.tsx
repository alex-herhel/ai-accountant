import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { InvoiceTotals } from "../src/invoice-totals";

const meta = { component: InvoiceTotals } satisfies Meta<typeof InvoiceTotals>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { totals: ["€1,531.00", "$420.00"] },
};

export const Empty: Story = {
  args: { totals: [] },
};
