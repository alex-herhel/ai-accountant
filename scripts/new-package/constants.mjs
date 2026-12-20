import { fileURLToPath } from "node:url";

export const TEMPLATES_DIR = fileURLToPath(new URL("./templates", import.meta.url));
export const COMPONENTS_DIR = fileURLToPath(new URL("../../frontend/components", import.meta.url));

export const TEMPLATE_EXTENSION = ".template";
export const NAME_PLACEHOLDER = "__name__";
export const COMPONENT_PLACEHOLDER = "__Component__";

// Lowercase words separated by single hyphens, for example "text-field".
export const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

export const INVALID_NAME_MESSAGE =
  "Pass a name in kebab-case, for example: npm run new:package -- text-field";
