import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  // An object with only `ignores` applies globally, to every config below.
  {
    ignores: [
      "**/node_modules/**",
      ".next/**",
      "coverage/**",
      "out/**",
      "build/**",
      "dist/**",
      "next-env.d.ts",
    ],
  },

  ...nextCoreWebVitals,
  ...nextTypescript,
];

export default eslintConfig;
