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

/** An empty answer means yes. */
export async function askYesNo(ask, question, report) {
  while (true) {
    const answer = await ask(question);
    const normalizedAnswer = answer.trim().toLowerCase();

    if (!normalizedAnswer || YES_ANSWERS.includes(normalizedAnswer)) return true;
    if (NO_ANSWERS.includes(normalizedAnswer)) return false;

    report(INVALID_ANSWER_MESSAGE);
  }
}

export async function askOptions(ask, componentsDir, report) {
  const name = await askName(ask, componentsDir, report);
  const test = await askYesNo(ask, QUESTIONS.test, report);
  const story = await askYesNo(ask, QUESTIONS.story, report);

  return { name, test, story };
}
