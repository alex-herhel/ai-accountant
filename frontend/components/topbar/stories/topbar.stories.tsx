import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Topbar } from "../src/topbar";

const meta = { component: Topbar } satisfies Meta<typeof Topbar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const SignedIn: Story = {
  args: { email: "demo@example.com", onSignOut: () => {} },
};

export const Loading: Story = {
  args: { onSignOut: () => {} },
};
