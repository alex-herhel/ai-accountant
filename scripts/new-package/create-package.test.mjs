// @vitest-environment node
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, expect, test } from "vitest";
import { createPackage } from "./create-package.mjs";

let componentsDir;

beforeEach(() => {
  const prefix = path.join(tmpdir(), "new-package-");
  componentsDir = mkdtempSync(prefix);
});

test("creates a package with all its files", () => {
  const packageDir = createPackage("text-field", componentsDir);

  const entries = readdirSync(packageDir, { recursive: true });
  expect(entries.sort()).toEqual([
    "package.json",
    "src",
    "src/index.ts",
    "src/text-field.stories.tsx",
    "src/text-field.styles.ts",
    "src/text-field.test.tsx",
    "src/text-field.tsx",
    "src/text-field.types.ts",
    "tsconfig.json",
  ]);
});

test("fills in the package and component names", () => {
  const packageDir = createPackage("text-field", componentsDir);

  const manifest = readFileSync(path.join(packageDir, "package.json"), "utf8");
  const component = readFileSync(path.join(packageDir, "src/text-field.tsx"), "utf8");
  expect(manifest).toContain('"name": "@ai-accountant/text-field"');
  expect(component).toContain("export function TextField(");
});

test("does not overwrite an existing package", () => {
  createPackage("button", componentsDir);
  expect(() => createPackage("button", componentsDir)).toThrow("already exists");
});

test.each(["", "TextField", "text_field", "../button", "button-"])(
  "rejects the name %j",
  (name) => {
    expect(() => createPackage(name, componentsDir)).toThrow("kebab-case");
  },
);
