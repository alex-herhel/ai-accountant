import { findNameProblem } from "./create-package.mjs";
import { INVALID_ANSWER_MESSAGE, NO_ANSWERS, QUESTIONS, YES_ANSWERS } from "./constants.mjs";

/** Asks again until the name is valid and free; `ask` shows a question and returns the answer. */
export async function askName(ask, componentsDir, report) {
  while (true) {
    const answer = await ask(QUESTIONS.name);
    const name = answer.trim();

    const problem = findNameProblem(name, componentsDir);
    if (!problem) return name;

    report(problem);
  }
}

/** Reads a typed yes or no; an empty answer means yes. */
export async function askTypedYesNo(ask, question, report) {
  while (true) {
    const answer = await ask(question);
    const normalizedAnswer = answer.trim().toLowerCase();

    if (!normalizedAnswer || YES_ANSWERS.includes(normalizedAnswer)) return true;
    if (NO_ANSWERS.includes(normalizedAnswer)) return false;

    report(INVALID_ANSWER_MESSAGE);
  }
}

/** `io` asks in the terminal or reads piped answers: see terminal-io.mjs and piped-io.mjs. */
export async function askOptions(io, componentsDir, report) {
  const name = await askName(io.askText, componentsDir, report);
  const test = await io.askYesNo(QUESTIONS.test);
  const story = await io.askYesNo(QUESTIONS.story);

  return { name, test, story };
}
