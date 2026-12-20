import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CardGrid } from "../src/card-grid";

const meta = { component: CardGrid } satisfies Meta<typeof CardGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <div>First card</div>
        <div>Second card</div>
        <div>Third card</div>
      </>
    ),
  },
};
