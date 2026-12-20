import { createInterface } from "node:readline";
import { CANCELLED_MESSAGE, COMPONENTS_DIR } from "./constants.mjs";
import { createPackage } from "./create-package.mjs";
import { askOptions } from "./prompts.mjs";

const lineReader = createInterface({ input: process.stdin });
// Reading lines one by one also works when the answers are piped in.
const lines = lineReader[Symbol.asyncIterator]();

async function ask(question) {
  process.stdout.write(question);

  const line = await lines.next();
  if (line.done) {
    throw new Error(CANCELLED_MESSAGE);
  }

  return line.value;
}

try {
  const { name, ...options } = await askOptions(ask, COMPONENTS_DIR, console.error);
  const packageDir = createPackage(name, COMPONENTS_DIR, options);
  console.log(`Created ${packageDir}. Run "npm install" to link it.`);
} catch (error) {
  console.error(`\n${error.message}`);
  process.exitCode = 1;
} finally {
  lineReader.close();
}
