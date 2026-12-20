import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../src/button";

const meta = { component: Button } satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { children: "Sign in" },
};

export const Text: Story = {
  args: { children: "Sign out", variant: "text" },
};

export const Disabled: Story = {
  args: { children: "Signing in…", disabled: true },
};
