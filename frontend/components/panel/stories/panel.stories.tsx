import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Panel } from "../src/panel";

const meta = { component: Panel } satisfies Meta<typeof Panel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: "All invoices", aside: "6 records", children: "Content" },
};
