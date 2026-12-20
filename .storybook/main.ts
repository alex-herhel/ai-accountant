import type { StorybookConfig } from "@storybook/nextjs-vite";

const config: StorybookConfig = {
  stories: ["../frontend/components/*/stories/*.stories.tsx"],
  framework: "@storybook/nextjs-vite",
  core: { disableTelemetry: true },

  // Tailwind runs through the same PostCSS config as the application.
  viteFinal: (viteConfig) => ({ ...viteConfig, css: { postcss: "./frontend" } }),
};

export default config;
