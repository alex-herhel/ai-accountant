import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { EmptyState } from "../src/empty-state";

const meta = { component: EmptyState } satisfies Meta<typeof EmptyState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { message: "No invoices match your search." },
};
