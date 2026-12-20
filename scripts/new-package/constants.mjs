import { fileURLToPath } from "node:url";

export const TEMPLATES_DIR = fileURLToPath(new URL("./templates", import.meta.url));
export const COMPONENTS_DIR = fileURLToPath(new URL("../../frontend/components", import.meta.url));

export const TEMPLATE_EXTENSION = ".template";
export const NAME_PLACEHOLDER = "__name__";
export const COMPONENT_PLACEHOLDER = "__Component__";

// Optional templates, created only when the user agrees.
export const TEST_TEMPLATE_SUFFIX = ".test.tsx.template";
export const STORY_TEMPLATE_SUFFIX = ".stories.tsx.template";

// Lowercase words separated by single hyphens, for example "text-field".
export const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

export const QUESTIONS = {
  name: "Component name (kebab-case: lowercase letters, digits, and hyphens, for example text-field): ",
  test: "Create a test file? (Y/n): ",
  story: "Create a Storybook story? (Y/n): ",
};

export const YES_ANSWERS = ["y", "yes"];
export const NO_ANSWERS = ["n", "no"];

export const INVALID_NAME_MESSAGE =
  "The name must be kebab-case: lowercase letters, digits, and single hyphens, for example text-field.";
export const INVALID_ANSWER_MESSAGE = "Answer y or n.";
export const CANCELLED_MESSAGE = "Cancelled: no package was created.";
