// @vitest-environment node
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, expect, test } from "vitest";
import { createPackage } from "./create-package.mjs";

const ALL_FILES = { test: true, story: true };
let componentsDir;

beforeEach(() => {
  const prefix = path.join(tmpdir(), "new-package-");
  componentsDir = mkdtempSync(prefix);
});

function listFiles(packageDir) {
  const entries = readdirSync(packageDir, { recursive: true });
  return entries.sort();
}

test("creates a package with all its files", () => {
  const packageDir = createPackage("text-field", componentsDir, ALL_FILES);

  expect(listFiles(packageDir)).toEqual([
    "package.json",
    "src",
    "src/index.ts",
    "src/styles.ts",
    "src/text-field.test.tsx",
    "src/text-field.tsx",
    "src/types.ts",
    "stories",
    "stories/text-field.stories.tsx",
    "tsconfig.json",
  ]);
});

test("leaves out the test file when it is not wanted", () => {
  const packageDir = createPackage("text-field", componentsDir, { test: false, story: true });

  const files = listFiles(packageDir);
  expect(files).not.toContain("src/text-field.test.tsx");
  expect(files).toContain("stories/text-field.stories.tsx");
});

test("leaves out the story when it is not wanted", () => {
  const packageDir = createPackage("text-field", componentsDir, { test: true, story: false });

  const files = listFiles(packageDir);
  expect(files).not.toContain("stories");
  expect(files).toContain("src/text-field.test.tsx");
});

test("fills in the package and component names", () => {
  const packageDir = createPackage("text-field", componentsDir, ALL_FILES);

  const manifest = readFileSync(path.join(packageDir, "package.json"), "utf8");
  const component = readFileSync(path.join(packageDir, "src/text-field.tsx"), "utf8");
  expect(manifest).toContain('"name": "@ai-accountant/text-field"');
  expect(component).toContain("export function TextField(");
});

test("does not overwrite an existing package", () => {
  createPackage("button", componentsDir, ALL_FILES);

  const createAgain = () => createPackage("button", componentsDir, ALL_FILES);
  expect(createAgain).toThrow("already exists");
});

test.each(["", "TextField", "text_field", "../button", "button-"])(
  "rejects the name %j",
  (name) => {
    const create = () => createPackage(name, componentsDir, ALL_FILES);
    expect(create).toThrow("kebab-case");
  },
);
