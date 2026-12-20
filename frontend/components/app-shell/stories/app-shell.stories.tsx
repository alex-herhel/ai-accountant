import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AppShell } from "../src/app-shell";

const meta = { component: AppShell } satisfies Meta<typeof AppShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    homeHref: "/dashboard",
    activeHref: "/dashboard",
    links: [
      { label: "Overview", href: "/dashboard" },
      { label: "Invoices", href: "/invoices" },
    ],
    email: "demo@example.com",
    onSignOut: () => {},
    children: "Page content",
  },
};
