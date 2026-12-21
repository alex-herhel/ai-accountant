# Instructions for AI coding agents

## Project and phase

AI Accountant is a synthetic-data portfolio demonstration of AI-assisted financial operations. Read README and the relevant documents in `docs/` before changing behavior. Implement only the active roadmap phase; do not build future functionality speculatively.

## Technology and structure

Follow the planned stack: Next.js/React/TypeScript and Tailwind CSS for the frontend; Python 3.12+, FastAPI, Pydantic, SQLAlchemy, and Alembic for the backend; LangGraph for agent workflows; PostgreSQL for persistence. MCP, pgvector, Redis, and Langfuse are conditional later additions. Keep API business logic, authorization, validation, and database access in the backend. Agent workflows use explicit backend tools. Do not add dependencies without a concrete requirement.

### Project structure

Put new code where this structure says. Do not mix a move of existing code with a behavior change.

```text
ai-accountant/
├── package.json              # npm workspaces and all npm commands
├── .storybook/               # one Storybook for all components
├── plopfile.mjs              # questions of new:package
├── templates/components/     # example-component: the working template of new:package
├── theme/theme.css           # shared Tailwind colors, fonts, and sizes; not a component
├── frontend/
│   ├── components/
│   │   └── button/           # every component is its own package
│   │       ├── package.json
│   │       ├── tsconfig.json
│   │       ├── stories/
│   │       │   └── button.stories.tsx
│   │       └── src/
│   │           ├── index.ts
│   │           ├── button.tsx
│   │           ├── button.test.tsx
│   │           ├── styles.ts         # Tailwind classes
│   │           ├── types.ts
│   │           └── constants.ts      # only when needed
│   └── src/
│       ├── app/              # pages: take data from features, pass it to components
│       │   └── (workspace)/  # pages for signed-in users, with a shared layout
│       ├── features/         # auth, invoices: logic and API requests
│       ├── lib/api/          # shared API client and session token
│       └── constants.ts      # shared routes and API addresses
└── backend/
    ├── migrations/
    └── app/
        ├── main.py           # only connects routers
        ├── conftest.py       # shared test setup
        ├── core/             # settings, database, shared constants
        ├── auth/
        ├── invoices/
        ├── documents/
        ├── extraction/
        ├── checks/
        └── demo/
```

A backend folder contains only the files it needs: `router.py`, `service.py`, `models.py`, `schemas.py`, `constants.py`, and its tests.

## Engineering conventions

Prefer small, typed, readable changes and deterministic business rules for financial validation and anomaly detection. Treat external and model-produced input as untrusted. Document significant architectural decisions as ADRs. Keep user-facing behavior and API contracts consistent with the PRD and architecture documents.

### Readable code

Write code that a person can read once and understand.

1. **No call inside another call.** Save the result in a named constant, then pass it on.

   ```python
   # Avoid
   return list(db.scalars(select(Document).where(is_owner)))

   # Prefer
   query = select(Document).where(is_owner)
   documents = db.scalars(query)
   return list(documents)
   ```

   Declarations are an exception: `Depends(...)`, table columns, and types.

2. **No values that need context to understand.** Move numbers, strings used in comparisons, and all interface text to constants in a separate file. Exceptions: `0`, `1`, an empty string, `null`/`None`, and test data inside tests.
3. **One folder per business area.** Do not collect unrelated files in one folder.
4. **One component per file and per package** in `frontend/components/`. A component has its own markup or behavior: a single wrapper element used in one place stays in the page. with its own styles, types, story, and test. Create it with `npm run new:package`, which asks for the name and the optional files, then run `npm install`; or create it by hand with the same structure. Components never request data: they receive it through props. Style them with Tailwind CSS. A component checks its required props at runtime, because data from the API is not checked by TypeScript: when a required value is missing or empty, it returns `null`. Its tests cover both the happy path and every missing required prop.
5. **Thin routes.** A route accepts the request and returns the response; the logic lives in `service.py`.
6. **One function does one thing.** If describing it needs the word "and", split it. Aim for at most 20 lines per function and 150 per file; a longer one is fine when it is still easy to read.
7. **Return early.** When something required is missing or invalid, leave the function first, then do the main work without nested conditions.
8. **Full names:** `invoice`, not `i` or `inv`.
9. **Nothing for the future.** Solve the current task with the simplest code that works. Never drop security or money checks to make code shorter.
10. **Comments explain why,** not what the code does.
11. **Tests live next to the code they check.** One test checks one behavior.

### Constants and types

- Keep constants and types in separate files next to the code that uses them. Move one towards the root only when several files need it.
- Components: `constants.ts`, `types.ts`, and `styles.ts` in the package `src/` folder.
- Frontend: `constants.ts` and `types.ts` in a page or feature folder. A page may also have `styles.ts` for its own layout, such as a grid around components.
- Backend: `constants.py`, `models.py`, and `schemas.py` in each business folder; shared constants go in `core/constants.py`.
- Keep literal values in Alembic migrations: they are a historical snapshot and must not follow later constant changes.

## Tests and verification

Write tests for business-critical behavior as implementation begins. Run relevant tests and quality checks for changed code, and report what was run. Do not claim verification that was not performed. Do not add tests during a documentation-only task unless requested.

## Security requirements

- Use synthetic data only; never add real financial documents, personal data, credentials, or `.env` files.
- Keep secrets out of source, prompts, logs, traces, and model inputs unless explicitly required and protected.
- Never allow LLM-generated arbitrary SQL or direct database access.
- Never let agents bypass backend authorization, deterministic validation, or approval gates.
- Require human approval for sensitive or financially significant actions; confidence does not remove that requirement.
- Validate model output and all external input; explain flags and preserve auditable decisions.

## Git workflow

Use GitHub Flow: `main` is stable; work on a separate feature branch and submit through a pull request. Do not commit directly to `main`, force-push to `main`, or commit unless asked.

### Branch names

Create every branch from an up-to-date `main` and name it `<prefix>/<change-in-kebab-case>`, with no other levels:

- `feat/`: new functionality for the user or the API, for example `feat/confirm-invoice-draft`.
- `fix/`: a bug fix, for example `fix/invoice-total-rounding`.
- `minor/`: an improvement without new functionality, such as refactoring, tooling, or documentation, for example `minor/add-project-skills`.
- `patch/`: a very small change, such as a typo, a dependency version, or a setting, for example `patch/update-readme-commands`.

The pull request title is exactly the branch name, for example `feat/confirm-invoice-draft`, so the list of pull requests shows what each one changes.

### Pull request size

- Keep pull requests small enough to review. Aim for at most 15 changed files; the limit is 20.
- If a pull request would exceed 20 files, ask the user directly whether a larger one is acceptable before creating it.
- Every changed file counts, including configuration, generated files, and lockfiles.
- Prefer one component per pull request over many files that nobody can review.
- One pull request covers one logical step with a clear purpose. It must build and pass checks on top of the previous one.
- When a task needs several pull requests, propose the split before writing code, and list them in merge order.
