import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { InvoiceDetails } from "../src/invoice-details";

const meta = { component: InvoiceDetails } satisfies Meta<typeof InvoiceDetails>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    invoice: {
      supplier: "Synthetic Supplies",
      invoiceNumber: "S-100",
      issueDate: "2026-11-05",
      currency: "EUR",
      subtotal: "€1,000.00",
      tax: "€190.00",
      total: "€1,190.00",
      category: "Cloud & hosting",
      status: "Recorded",
    },
  },
};
