import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

const COMPONENTS_DIR = "frontend/components";

// The template is a working component, so editors and checks understand it.
const TEMPLATE_DIR = "templates/components/example-component";
const TEMPLATE_NAME = "example-component";
const TEMPLATE_COMPONENT_NAME = "ExampleComponent";

const TEST_FILE_SUFFIX = ".test.tsx";
const STORIES_DIR = "stories";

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

/** Template files relative to the template folder, without the ones the user does not want. */
function listTemplateFiles({ test, story }) {
  const entries = readdirSync(TEMPLATE_DIR, { recursive: true, withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile());
  const paths = files.map((file) => path.relative(TEMPLATE_DIR, `${file.parentPath}/${file.name}`));

  return paths.filter((filePath) => {
    if (!test && filePath.endsWith(TEST_FILE_SUFFIX)) return false;
    if (!story && filePath.startsWith(STORIES_DIR)) return false;
    return true;
  });
}

export default function createGenerators(plop) {
  const toPascalCase = plop.getHelper("pascalCase");

  function renameTemplate(text, name) {
    const componentName = toPascalCase(name);
    return text.replaceAll(TEMPLATE_NAME, name).replaceAll(TEMPLATE_COMPONENT_NAME, componentName);
  }

  function createFileAction(filePath, name) {
    const targetPath = renameTemplate(filePath, name);

    return {
      type: "add",
      path: `${COMPONENTS_DIR}/${name}/${targetPath}`,
      templateFile: `${TEMPLATE_DIR}/${filePath}`,
      transform: (content) => renameTemplate(content, name),
    };
  }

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
    actions: (answers) => {
      const templateFiles = listTemplateFiles(answers);
      const fileActions = templateFiles.map((filePath) => createFileAction(filePath, answers.name));
      const doneMessage = `Created ${COMPONENTS_DIR}/${answers.name}. Run "npm install" to link it.`;

      return [...fileActions, doneMessage];
    },
  });
}
