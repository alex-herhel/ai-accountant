import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LoginForm } from "../src/login-form";

const meta = { component: LoginForm } satisfies Meta<typeof LoginForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { onSubmit: () => {} },
};

export const WithError: Story = {
  args: { error: "Invalid email or password.", onSubmit: () => {} },
};

export const Submitting: Story = {
  args: { submitting: true, onSubmit: () => {} },
};
