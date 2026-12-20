import type { Preview } from "@storybook/nextjs-vite";
import "../theme/theme.css";

const preview: Preview = {
  parameters: { nextjs: { appDirectory: true } },
};

export default preview;
