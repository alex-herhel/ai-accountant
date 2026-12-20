# Instructions for AI coding agents

## Project and phase

AI Accountant is a synthetic-data portfolio demonstration of AI-assisted financial operations. Read README and the relevant documents in `docs/` before changing behavior. Implement only the active roadmap phase; do not build future functionality speculatively.

## Technology and structure

Follow the planned stack: Next.js/React/TypeScript for `apps/web`; Python 3.12+, FastAPI, Pydantic, SQLAlchemy, and Alembic for `services/api`; LangGraph for `services/agent`; PostgreSQL for persistence. MCP, pgvector, Redis, and Langfuse are conditional later additions. Keep API business logic, authorization, validation, and database access in the backend. Agent workflows use explicit backend tools. Do not add dependencies without a concrete requirement.

## Engineering conventions

Prefer small, typed, readable changes and deterministic business rules for financial validation and anomaly detection. Treat external and model-produced input as untrusted. Document significant architectural decisions as ADRs. Keep user-facing behavior and API contracts consistent with the PRD and architecture documents.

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

### Branch and pull request naming

Use the format `<type>/<scope>/<short-description>` for both branch names and PR titles. The agreed types are `feat` (new capability), `fix` (bug fix), `docs` (documentation), `refactor` (internal restructuring), `test` (tests), and `chore` (maintenance). Scope is `minor` for a small, focused change and `major` for a broad change. Use a short kebab-case description after the second slash. Example: `feat/minor/invoice-upload`.

PR titles must use the same format as their branch. Before opening a PR, provide the user with ready-to-paste text filled into `.github/PULL_REQUEST_TEMPLATE.md`. Keep the PR description factual: summarize change, motivation, verification, and relevant risks or follow-ups. Do not claim checks that were not run.
