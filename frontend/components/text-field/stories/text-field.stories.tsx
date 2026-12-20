import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { TextField } from "../src/text-field";

const meta = { component: TextField } satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Email: Story = {
  args: { label: "Email", name: "email", type: "email" },
};

export const Password: Story = {
  args: { label: "Password", name: "password", type: "password" },
};
