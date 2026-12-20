import { COMPONENTS_DIR } from "./constants.mjs";
import { createPackage } from "./create-package.mjs";

const name = process.argv[2] ?? "";

try {
  const packageDir = createPackage(name, COMPONENTS_DIR);
  console.log(`Created ${packageDir}. Run "npm install" to link it.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
