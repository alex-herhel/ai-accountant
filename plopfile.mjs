import { existsSync } from "node:fs";

const COMPONENTS_DIR = "frontend/components";
const TEMPLATES_DIR = "templates/component";

// Lowercase words separated by single hyphens, for example "text-field".
const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const INVALID_NAME_MESSAGE =
  "Use kebab-case: lowercase letters, digits, and single hyphens, for example text-field.";

const YES_NO_CHOICES = [
  { name: "Yes", value: true },
  { name: "No", value: false },
];

function validateName(name) {
  if (!NAME_PATTERN.test(name)) return INVALID_NAME_MESSAGE;
  if (existsSync(`${COMPONENTS_DIR}/${name}`)) return `${COMPONENTS_DIR}/${name} already exists.`;
  return true;
}

/** Leaves out the test file and the story when the user does not want them. */
function getTemplateFiles({ test, story }) {
  const skippedTest = test ? [] : ["!**/*.test.tsx.hbs"];
  const skippedStory = story ? [] : ["!**/stories/**"];
  return [`${TEMPLATES_DIR}/**`, ...skippedTest, ...skippedStory];
}

export default function createGenerators(plop) {
  plop.setGenerator("component", {
    description: "Create a UI component package",
    prompts: [
      {
        type: "input",
        name: "name",
        message: "🚀 Component name (kebab-case, for example text-field):",
        validate: validateName,
      },
      { type: "list", name: "test", message: "Create a test file?", choices: YES_NO_CHOICES },
      {
        type: "list",
        name: "story",
        message: "Create a Storybook story?",
        choices: YES_NO_CHOICES,
      },
    ],
    actions: (answers) => [
      {
        type: "addMany",
        destination: `${COMPONENTS_DIR}/{{name}}`,
        base: TEMPLATES_DIR,
        templateFiles: getTemplateFiles(answers),
        stripExtensions: ["hbs"],
        globOptions: { dot: false },
      },
      `Created ${COMPONENTS_DIR}/${answers.name}. Run "npm install" to link it.`,
    ],
  });
}
