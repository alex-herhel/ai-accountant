import { intro, outro } from "@clack/prompts";
import { COMPONENTS_DIR, TITLE } from "./constants.mjs";
import { createPackage } from "./create-package.mjs";
import { getOptions } from "./prompts.mjs";

const nameArgument = process.argv[2];
// The frame of the questions is drawn only when there are questions.
const finish = nameArgument ? console.log : outro;
if (!nameArgument) {
  intro(TITLE);
}

try {
  const { name, ...files } = await getOptions(nameArgument, COMPONENTS_DIR);
  const packageDir = createPackage(name, COMPONENTS_DIR, files);
  finish(`Created ${packageDir}. Run "npm install" to link it.`);
} catch (error) {
  finish(error.message);
  process.exitCode = 1;
}
