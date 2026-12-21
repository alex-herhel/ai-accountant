---
name: new-component
description: Create a UI component package in frontend/components following the project rules. Use when asked to add a component, or when a page contains styled markup that should become a component.
---

# New component

1. Check that it is worth a component: it has its own markup or behavior, not only one wrapper element used in one place. Otherwise keep the markup in the page, with classes in the page `styles.ts`.
2. Choose a kebab-case name that says what the component shows, for example `invoice-row`. Check that `frontend/components/<name>/` does not exist yet.
3. From the repository root, run `npm run new:package -- <name> Yes Yes`: the answers after the name create a test file and a story without questions. Then run `npm install` to link the package.
4. Write the component in `src/<name>.tsx`:
   - It first checks every required prop and returns `null` when one is missing or empty. A valid zero stays valid.
   - It receives all data through props and never requests the API, reads the session, or uses routing hooks.
   - Values arrive ready to show: formatting and mapping happen in `frontend/src/features/`.
   - Interface text and values that need context go to `src/constants.ts`.
5. Put Tailwind classes in `src/styles.ts`. Use the tokens from `theme/theme.css`; add a token there instead of repeating an arbitrary value.
6. Put props types in `src/types.ts` and export the component and its public types from `src/index.ts`.
7. Use another component through its package, for example `@ai-accountant/button`, and add it to `dependencies` in `package.json`. Add `next` to `peerDependencies` only when the component imports it.
8. Write one story per meaningful state in `stories/<name>.stories.tsx`, and tests in `src/<name>.test.tsx`: the happy path and each missing required prop, one behavior per test.
9. Add the package to `frontend/package.json` when a page uses it.
10. Run `npm run format`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build-storybook`.

A component is one pull request. Each new package adds about seven files, so count them against the limit in AGENTS.md.
