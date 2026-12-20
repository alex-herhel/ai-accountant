// @vitest-environment node
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, expect, test, vi } from "vitest";
import { INVALID_ANSWER_MESSAGE, INVALID_NAME_MESSAGE, QUESTIONS } from "./constants.mjs";
import { askName, askOptions, askTypedYesNo } from "./prompts.mjs";

let componentsDir;

beforeEach(() => {
  const prefix = path.join(tmpdir(), "new-package-");
  componentsDir = mkdtempSync(prefix);
});

/** Answers the questions in order, like a user typing them. */
function answerWith(...answers) {
  return vi.fn(async () => answers.shift() ?? "");
}

test("asks for the name, the test, and the story", async () => {
  const io = { askText: answerWith("text-field"), askYesNo: vi.fn(async () => false) };

  const options = await askOptions(io, componentsDir, vi.fn());
  expect(options).toEqual({ name: "text-field", test: false, story: false });
  expect(io.askYesNo.mock.calls).toEqual([[QUESTIONS.test], [QUESTIONS.story]]);
});

test("asks again until the name is kebab-case", async () => {
  const ask = answerWith("TextField", "text_field", " text-field ");
  const report = vi.fn();

  const name = await askName(ask, componentsDir, report);
  expect(name).toBe("text-field");
  expect(report).toHaveBeenCalledTimes(2);
  expect(report).toHaveBeenCalledWith(INVALID_NAME_MESSAGE);
});

test("asks again when the component already exists", async () => {
  const existingDir = path.join(componentsDir, "button");
  mkdirSync(existingDir);
  const ask = answerWith("button", "icon-button");
  const report = vi.fn();

  const name = await askName(ask, componentsDir, report);
  expect(name).toBe("icon-button");
  expect(report.mock.calls[0][0]).toContain("already exists");
});

test.each([
  ["", true],
  ["Y", true],
  ["yes", true],
  ["n", false],
  [" NO ", false],
])("understands the answer %j", async (answer, expected) => {
  const ask = answerWith(answer);

  const result = await askTypedYesNo(ask, QUESTIONS.test, vi.fn());
  expect(result).toBe(expected);
});

test("asks again after an unclear answer", async () => {
  const ask = answerWith("maybe", "n");
  const report = vi.fn();

  const result = await askTypedYesNo(ask, QUESTIONS.test, report);
  expect(result).toBe(false);
  expect(report).toHaveBeenCalledWith(INVALID_ANSWER_MESSAGE);
});
