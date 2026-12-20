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
  name: "🚀 Component name (kebab-case: lowercase letters, digits, and hyphens, for example text-field): ",
  test: "Create a test file?",
  story: "Create a Storybook story?",
};

// Without a terminal, for example when the answers are piped in, yes and no are typed.
export const TYPED_ANSWER_HINT = " (Y/n): ";
export const YES_ANSWERS = ["y", "yes"];
export const NO_ANSWERS = ["n", "no"];

export const CHOICES = ["Yes", "No"];
export const YES_INDEX = 0;

const GREEN = "\x1b[32m";
const RESET_COLOR = "\x1b[0m";
export const SELECTED_MARK = `${GREEN}●${RESET_COLOR}`;
export const UNSELECTED_MARK = "○";
export const colorAnswer = (answer) => `${GREEN}${answer}${RESET_COLOR}`;

export const KEY_STEPS = { up: -1, left: -1, down: 1, right: 1 };
export const CONFIRM_KEY = "return";
export const CANCEL_KEY = "c";

export const HIDE_CURSOR = "\x1b[?25l";
export const SHOW_CURSOR = "\x1b[?25h";
/** Moves the cursor up by the given number of lines and clears everything below. */
export const clearLines = (count) => `\x1b[${count}A\x1b[0J`;

export const INVALID_NAME_MESSAGE =
  "The name must be kebab-case: lowercase letters, digits, and single hyphens, for example text-field.";
export const INVALID_ANSWER_MESSAGE = "Answer y or n.";
export const CANCELLED_MESSAGE = "Cancelled: no package was created.";
