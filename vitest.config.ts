import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const frontendSource = fileURLToPath(new URL("./frontend/src", import.meta.url));

export default defineConfig({
  resolve: { alias: { "@": frontendSource } },
  test: {
    environment: "jsdom",
    include: ["{frontend,templates}/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
