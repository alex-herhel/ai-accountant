import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { WarningList } from "../src/warning-list";

const meta = { component: WarningList } satisfies Meta<typeof WarningList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    warnings: [
      {
        id: "total_mismatch",
        message: "Subtotal 1000.00 plus tax 190.00 is 1190.00, but the total is 1180.00.",
      },
      {
        id: "duplicate_number",
        message: "An invoice with number S-100 from this supplier already exists.",
        links: [{ label: "Open invoice S-100", href: "/invoices/1" }],
      },
    ],
  },
};
