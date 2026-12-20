import { emitKeypressEvents } from "node:readline";
import { createInterface } from "node:readline/promises";
import { moveSelection, renderAnswer, renderChoice } from "./choice.mjs";
import {
  CANCEL_KEY,
  CANCELLED_MESSAGE,
  CHOICES,
  clearLines,
  CONFIRM_KEY,
  HIDE_CURSOR,
  KEY_STEPS,
  SHOW_CURSOR,
  YES_INDEX,
} from "./constants.mjs";

async function askText(question) {
  const lineReader = createInterface({ input: process.stdin, output: process.stdout });

  try {
    return await lineReader.question(question);
  } finally {
    lineReader.close();
  }
}

function startKeyReading() {
  emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdout.write(HIDE_CURSOR);
}

function stopKeyReading(onKey) {
  process.stdin.off("keypress", onKey);
  process.stdin.setRawMode(false);
  process.stdin.pause();
  process.stdout.write(SHOW_CURSOR);
}

/** Lets the user pick a choice with the arrow keys and confirm it with Enter. */
function askChoice(question, choices) {
  const lineCount = choices.length + 1;
  let selectedIndex = 0;

  function draw(screen) {
    process.stdout.write(`${clearLines(lineCount)}${screen}\n`);
  }

  return new Promise((resolve, reject) => {
    function onKey(_text, key) {
      if (key.ctrl && key.name === CANCEL_KEY) {
        stopKeyReading(onKey);
        reject(new Error(CANCELLED_MESSAGE));
        return;
      }

      if (key.name === CONFIRM_KEY) {
        stopKeyReading(onKey);
        draw(renderAnswer(question, choices[selectedIndex]));
        resolve(selectedIndex);
        return;
      }

      const step = KEY_STEPS[key.name];
      if (!step) return;

      selectedIndex = moveSelection(selectedIndex, step, choices.length);
      draw(renderChoice(question, choices, selectedIndex));
    }

    startKeyReading();
    process.stdout.write(`${renderChoice(question, choices, selectedIndex)}\n`);
    process.stdin.on("keypress", onKey);
  });
}

async function askYesNo(question) {
  const selectedIndex = await askChoice(question, CHOICES);
  return selectedIndex === YES_INDEX;
}

export function createTerminalIo() {
  return { askText, askYesNo, close: () => {} };
}
