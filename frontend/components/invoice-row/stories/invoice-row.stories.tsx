import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { InvoiceRow } from "../src/invoice-row";

const meta = { component: InvoiceRow } satisfies Meta<typeof InvoiceRow>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    invoice: {
      id: "1",
      href: "/invoices/1",
      supplier: "Synthetic Supplies",
      currency: "EUR",
      invoiceNumber: "S-100",
      issueDate: "2026-11-05",
      total: "€1,190.00",
      category: "Cloud & hosting",
      status: "Recorded",
    },
  },
  decorators: [
    (StoryRow) => (
      <table>
        <tbody>
          <StoryRow />
        </tbody>
      </table>
    ),
  ],
};
