import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Brand } from "../src/brand";

const meta = { component: Brand } satisfies Meta<typeof Brand>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
