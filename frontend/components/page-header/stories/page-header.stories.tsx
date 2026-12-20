import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PageHeader } from "../src/page-header";

const meta = { component: PageHeader } satisfies Meta<typeof PageHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    eyebrow: "Workspace",
    title: "Invoices",
    description: "Browse and inspect invoices in your workspace.",
  },
};
