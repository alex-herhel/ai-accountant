import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Sidebar } from "../src/sidebar";

const meta = { component: Sidebar } satisfies Meta<typeof Sidebar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    homeHref: "/dashboard",
    activeHref: "/invoices",
    links: [
      { label: "Overview", href: "/dashboard" },
      { label: "Invoices", href: "/invoices" },
    ],
  },
};
