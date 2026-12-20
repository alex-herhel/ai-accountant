import { createInterface } from "node:readline";
import { CANCELLED_MESSAGE, TYPED_ANSWER_HINT } from "./constants.mjs";
import { askTypedYesNo } from "./prompts.mjs";

/** Reads one answer per line, for input that is not a terminal. */
export function createPipedIo(input, output, report) {
  const lineReader = createInterface({ input });
  // Lines are read one by one, so answers that arrive together are not lost.
  const lines = lineReader[Symbol.asyncIterator]();

  async function askText(question) {
    output.write(question);

    const line = await lines.next();
    if (line.done) {
      throw new Error(CANCELLED_MESSAGE);
    }

    return line.value;
  }

  function askYesNo(question) {
    const typedQuestion = question + TYPED_ANSWER_HINT;
    return askTypedYesNo(askText, typedQuestion, report);
  }

  return { askText, askYesNo, close: () => lineReader.close() };
}
