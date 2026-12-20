import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  // An object with only `ignores` applies globally, to every config below.
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/next-env.d.ts",
      "backend/**",
      "storybook-static/**",
    ],
  },

  ...nextCoreWebVitals,
  ...nextTypescript,

  { settings: { next: { rootDir: "frontend/" } } },
];

export default eslintConfig;
