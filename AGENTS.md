# Instructions for AI coding agents

## Project and phase

AI Accountant is a synthetic-data portfolio demonstration of AI-assisted financial operations. Read README and the relevant documents in `docs/` before changing behavior. Implement only the active roadmap phase; do not build future functionality speculatively.

## Technology and structure

Follow the planned stack: Next.js/React/TypeScript for `apps/web`; Python 3.12+, FastAPI, Pydantic, SQLAlchemy, and Alembic for `services/api`; LangGraph for `services/agent`; PostgreSQL for persistence. MCP, pgvector, Redis, and Langfuse are conditional later additions. Keep API business logic, authorization, validation, and database access in the backend. Agent workflows use explicit backend tools. Do not add dependencies without a concrete requirement.

## Engineering conventions

Prefer small, typed, readable changes and deterministic business rules for financial validation and anomaly detection. Treat external and model-produced input as untrusted. Document significant architectural decisions as ADRs. Keep user-facing behavior and API contracts consistent with the PRD and architecture documents.

### Constants and types

- Keep constants and types out of the files that use them: put them in a separate file in the same directory.
- `apps/web`: `<file>.constants.ts` / `<file>.types.ts`, or `constants.ts` / `types.ts` in a route folder. Shared ones go in `src/constants.ts` / `src/types.ts`.
- `services/api`: `<module>_constants.py`; shared ones go in `app/constants.py`. Types live in `models.py` and `schemas.py`.
- Move a constant or type towards the root only when several files need it.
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

Use GitHub Flow: `main` is stable; work on a separate feature branch and submit through a pull request. Do not commit directly to `main`, force-push to `main`, or commit unless asked. For the initialization task the intended branch is `docs/initial-project-spec`; do not create additional branches.

### Pull request size

- A pull request changes at most 15 files. Up to 20 is allowed only as an exception, when a split would break the logic; explain why in the description.
- Every changed file counts, including configuration, generated files, and lockfiles.
- One pull request covers one logical step with a clear purpose. It must build and pass checks on top of the previous one.
- When a task needs more files, propose the split before writing code, and list the pull requests in merge order.
