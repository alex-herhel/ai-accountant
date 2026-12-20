// @vitest-environment node
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, expect, test } from "vitest";
import { INVALID_NAME_MESSAGE } from "./constants.mjs";
import { getOptions, validateName } from "./prompts.mjs";

let componentsDir;

beforeEach(() => {
  const prefix = path.join(tmpdir(), "new-package-");
  componentsDir = mkdtempSync(prefix);
});

test("accepts a free kebab-case name", () => {
  const problem = validateName("text-field", componentsDir);
  expect(problem).toBeUndefined();
});

test.each(["", undefined, "TextField", "text_field"])(
  "explains why %j is not kebab-case",
  (name) => {
    const problem = validateName(name, componentsDir);
    expect(problem).toBe(INVALID_NAME_MESSAGE);
  },
);

test("explains that the component already exists", () => {
  const existingDir = path.join(componentsDir, "button");
  mkdirSync(existingDir);

  const problem = validateName("button", componentsDir);
  expect(problem).toContain("already exists");
});

test("creates the test and the story without questions when a name is passed", async () => {
  const options = await getOptions("text-field", componentsDir);
  expect(options).toEqual({ name: "text-field", test: true, story: true });
});
