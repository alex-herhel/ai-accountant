import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { InvoiceTable } from "../src/invoice-table";

const meta = { component: InvoiceTable } satisfies Meta<typeof InvoiceTable>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    invoices: [
      {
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
    ],
  },
};

export const Empty: Story = {
  args: { invoices: [] },
};
