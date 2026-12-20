import { isCancel, select, text } from "@clack/prompts";
import {
  CANCELLED_MESSAGE,
  DEFAULT_FILES,
  NAME_EXAMPLE,
  QUESTIONS,
  YES_NO_OPTIONS,
} from "./constants.mjs";
import { findNameProblem } from "./create-package.mjs";

/** Returns the problem to show under the input, or undefined when the name can be used. */
export function validateName(name, componentsDir) {
  const problem = findNameProblem(name ?? "", componentsDir);
  return problem || undefined;
}

/** Ctrl+C or Escape returns a special value instead of an answer. */
function stopIfCancelled(answer) {
  if (isCancel(answer)) {
    throw new Error(CANCELLED_MESSAGE);
  }
}

async function askName(componentsDir) {
  const name = await text({
    message: QUESTIONS.name,
    placeholder: NAME_EXAMPLE,
    validate: (value) => validateName(value, componentsDir),
  });

  stopIfCancelled(name);
  return name;
}

async function askYesNo(message) {
  const answer = await select({ message, options: YES_NO_OPTIONS });

  stopIfCancelled(answer);
  return answer;
}

async function askOptions(componentsDir) {
  const name = await askName(componentsDir);
  const test = await askYesNo(QUESTIONS.test);
  const story = await askYesNo(QUESTIONS.story);

  return { name, test, story };
}

/** A name from the command line skips the questions; without it, the user is asked. */
export function getOptions(nameArgument, componentsDir) {
  if (nameArgument) {
    return { name: nameArgument, ...DEFAULT_FILES };
  }

  return askOptions(componentsDir);
}
