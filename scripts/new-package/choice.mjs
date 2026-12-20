import { colorAnswer, SELECTED_MARK, UNSELECTED_MARK } from "./constants.mjs";

/** The question with one line per choice; the selected choice has a green filled circle. */
export function renderChoice(question, choices, selectedIndex) {
  const choiceLines = choices.map((choice, index) => {
    const mark = index === selectedIndex ? SELECTED_MARK : UNSELECTED_MARK;
    return `  ${mark} ${choice}`;
  });

  return [question, ...choiceLines].join("\n");
}

/** What stays on the screen after the choice is confirmed. */
export function renderAnswer(question, answer) {
  const coloredAnswer = colorAnswer(answer);
  return `${question} ${coloredAnswer}`;
}

/** Moves the selection by one and wraps around at both ends. */
export function moveSelection(selectedIndex, step, choiceCount) {
  return (selectedIndex + step + choiceCount) % choiceCount;
}
