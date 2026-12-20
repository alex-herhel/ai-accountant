// @vitest-environment node
import { expect, test } from "vitest";
import { moveSelection, renderAnswer, renderChoice } from "./choice.mjs";
import { SELECTED_MARK, UNSELECTED_MARK } from "./constants.mjs";

test("marks only the selected choice with a filled circle", () => {
  const screen = renderChoice("Create a test file?", ["Yes", "No"], 1);
  expect(screen).toBe(`Create a test file?\n  ${UNSELECTED_MARK} Yes\n  ${SELECTED_MARK} No`);
});

test("keeps the question with the confirmed answer", () => {
  const screen = renderAnswer("Create a test file?", "Yes");
  expect(screen).toContain("Create a test file?");
  expect(screen).toContain("Yes");
});

test.each([
  [0, 1, 1],
  [1, 1, 0],
  [0, -1, 1],
])("moves from %i by %i to %i", (selectedIndex, step, expected) => {
  const nextIndex = moveSelection(selectedIndex, step, 2);
  expect(nextIndex).toBe(expected);
});
