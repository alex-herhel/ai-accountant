import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { StatusBadge } from "../src/status-badge";

const meta = { component: StatusBadge } satisfies Meta<typeof StatusBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Recorded" },
};
