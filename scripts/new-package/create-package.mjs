import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  COMPONENT_PLACEHOLDER,
  INVALID_NAME_MESSAGE,
  NAME_PATTERN,
  NAME_PLACEHOLDER,
  TEMPLATE_EXTENSION,
  TEMPLATES_DIR,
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

export function createPackage(name, componentsDir) {
  if (!NAME_PATTERN.test(name)) {
    throw new Error(INVALID_NAME_MESSAGE);
  }

  const packageDir = path.join(componentsDir, name);
  if (existsSync(packageDir)) {
    throw new Error(`${packageDir} already exists.`);
  }

  const entries = readdirSync(TEMPLATES_DIR, { recursive: true });
  const templatePaths = entries.filter((entry) => entry.endsWith(TEMPLATE_EXTENSION));
  for (const templatePath of templatePaths) {
    writeTemplate(templatePath, name, packageDir);
  }

  return packageDir;
}
