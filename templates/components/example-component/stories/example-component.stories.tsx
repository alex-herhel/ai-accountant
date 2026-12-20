import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ExampleComponent } from "../src/example-component";

const meta = { component: ExampleComponent } satisfies Meta<typeof ExampleComponent>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { children: "ExampleComponent" },
};
