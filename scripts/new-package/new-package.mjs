import { COMPONENTS_DIR } from "./constants.mjs";
import { createPackage } from "./create-package.mjs";
import { createPipedIo } from "./piped-io.mjs";
import { askOptions } from "./prompts.mjs";
import { createTerminalIo } from "./terminal-io.mjs";

const report = console.error;
const io = process.stdin.isTTY
  ? createTerminalIo()
  : createPipedIo(process.stdin, process.stdout, report);

try {
  const { name, ...options } = await askOptions(io, COMPONENTS_DIR, report);
  const packageDir = createPackage(name, COMPONENTS_DIR, options);
  console.log(`Created ${packageDir}. Run "npm install" to link it.`);
} catch (error) {
  console.error(`\n${error.message}`);
  process.exitCode = 1;
} finally {
  io.close();
}
