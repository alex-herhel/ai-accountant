import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Link } from "../src/link";

const meta = { component: Link } satisfies Meta<typeof Link>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Accent: Story = {
  args: { children: "View all invoices →", href: "/invoices" },
};

export const Muted: Story = {
  args: { children: "← Back to invoices", href: "/invoices", variant: "muted" },
};

export const Button: Story = {
  args: { children: "View invoices", href: "/invoices", variant: "button" },
};
