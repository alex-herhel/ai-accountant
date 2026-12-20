---
name: new-component
description: Create a UI component package in frontend/components following the project rules. Use when asked to add a component, or when a page contains styled markup that should become a component.
---

# New component

1. Choose a kebab-case name that says what the component shows, for example `invoice-row`. Check that `frontend/components/<name>/` does not exist yet.
2. From the repository root, run `npm run new:package` and answer its questions: the name, then choose Yes for a test file and Yes for a story with the arrow keys and Enter. Without a terminal, pipe the answers: `printf "<name>\ny\ny\n" | npm run new:package`. Then run `npm install` to link the package.
3. Write the component in `src/<name>.tsx`:
   - It first checks every required prop and returns `null` when one is missing or empty. A valid zero stays valid.
   - It receives all data through props and never requests the API, reads the session, or uses routing hooks.
   - Values arrive ready to show: formatting and mapping happen in `frontend/src/features/`.
   - Interface text and values that need context go to `src/constants.ts`.
4. Put Tailwind classes in `src/styles.ts`. Use the tokens from `theme/theme.css`; add a token there instead of repeating an arbitrary value.
5. Put props types in `src/types.ts` and export the component and its public types from `src/index.ts`.
6. Use another component through its package, for example `@ai-accountant/button`, and add it to `dependencies` in `package.json`. Add `next` to `peerDependencies` only when the component imports it.
7. Write one story per meaningful state in `stories/<name>.stories.tsx`, and tests in `src/<name>.test.tsx`: the happy path and each missing required prop, one behavior per test.
8. Add the package to `frontend/package.json` when a page uses it.
9. Run `npm run format`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build-storybook`.

A component is one pull request. Each new package adds about seven files, so count them against the limit in AGENTS.md.
