import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DetailRow } from "../src/detail-row";

const meta = { component: DetailRow } satisfies Meta<typeof DetailRow>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Supplier", value: "Synthetic Supplies" },
};
