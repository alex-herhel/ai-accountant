---
name: prepare-pr
description: Prepare, check, and publish a pull request following the project workflow. Use when starting a new task branch, when asked to commit, or when asked to create or publish a pull request.
---

# Prepare a pull request

## Before writing code

1. Check that the previous pull request is merged, then update `main`.
2. Create the branch from `main` with a name from "Branch names" in AGENTS.md.
3. If the task needs more than 20 changed files, propose a split into pull requests in merge order before writing code.

## Before committing

1. Run the checks for the changed parts:
   - frontend, components, and scripts, from the repository root: `npm run format:check`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run build-storybook`;
   - backend, from `backend/`: `uv run pytest`, and `uv run alembic check` when models changed.
2. Count the changed files with `git status --short`. Aim for 15; above 20, ask the user directly first.
3. Check the diff for secrets, `.env` files, real documents, and personal data. Do not commit any of them.

## Publishing

1. Commit and publish only when the user asks.
2. Write a short title as a conventional commit, for example `feat: confirm invoice drafts`.
3. Write the description for a reviewer: what changed and why, what to check first, and which checks were run with their results. Do not claim checks that were not run.
4. Push, open the pull request to `main`, and wait for the CI checks.
5. Tell the user the link and the result. The user reviews and merges.
