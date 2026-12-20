import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  COMPONENT_PLACEHOLDER,
  INVALID_NAME_MESSAGE,
  NAME_PATTERN,
  NAME_PLACEHOLDER,
  STORY_TEMPLATE_SUFFIX,
  TEMPLATE_EXTENSION,
  TEMPLATES_DIR,
  TEST_TEMPLATE_SUFFIX,
} from "./constants.mjs";

/** "text-field" becomes "TextField". */
function getComponentName(name) {
  const words = name.split("-");
  const capitalizedWords = words.map((word) => word.charAt(0).toUpperCase() + word.slice(1));
  return capitalizedWords.join("");
}

function fillTemplate(text, name) {
  const componentName = getComponentName(name);
  return text.replaceAll(NAME_PLACEHOLDER, name).replaceAll(COMPONENT_PLACEHOLDER, componentName);
}

function writeTemplate(templatePath, name, packageDir) {
  const sourcePath = path.join(TEMPLATES_DIR, templatePath);
  const template = readFileSync(sourcePath, "utf8");
  const content = fillTemplate(template, name);

  const relativePath = fillTemplate(templatePath, name).replace(TEMPLATE_EXTENSION, "");
  const targetPath = path.join(packageDir, relativePath);
  const targetDir = path.dirname(targetPath);

  mkdirSync(targetDir, { recursive: true });
  writeFileSync(targetPath, content);
}

function isWanted(templatePath, { test, story }) {
  if (templatePath.endsWith(TEST_TEMPLATE_SUFFIX)) return test;
  if (templatePath.endsWith(STORY_TEMPLATE_SUFFIX)) return story;
  return templatePath.endsWith(TEMPLATE_EXTENSION);
}

/** Returns why the name cannot be used, or an empty string when it can. */
export function findNameProblem(name, componentsDir) {
  if (!NAME_PATTERN.test(name)) {
    return INVALID_NAME_MESSAGE;
  }

  const packageDir = path.join(componentsDir, name);
  if (existsSync(packageDir)) {
    return `${packageDir} already exists.`;
  }

  return "";
}

export function createPackage(name, componentsDir, options) {
  const problem = findNameProblem(name, componentsDir);
  if (problem) {
    throw new Error(problem);
  }

  const packageDir = path.join(componentsDir, name);
  const entries = readdirSync(TEMPLATES_DIR, { recursive: true });
  const templatePaths = entries.filter((entry) => isWanted(entry, options));
  for (const templatePath of templatePaths) {
    writeTemplate(templatePath, name, packageDir);
  }

  return packageDir;
}
