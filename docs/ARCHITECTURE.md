# Architecture

## Target system

The planned system separates user interaction, business controls, and AI workflow orchestration. `frontend`, `backend`, and PostgreSQL are implemented; `services/agent` and `services/mcp` remain design boundaries.

```text
User -> frontend -> backend -> PostgreSQL
                       ^
                       | explicitly defined tools
                  services/agent
                       |
                  Claude API
services/mcp (later, selected controlled capabilities)
```

## Component responsibilities

- `frontend`: Next.js UI for dashboard, documents, assistant, and review/approval flows; calls the API and does not own business rules.
- `frontend/components`: interface components, one package each, shown in Storybook; they receive data through props and never call the API.
- `theme`: design tokens shared by `frontend` and Storybook.
- `backend`: FastAPI boundary for authentication, authorization, input validation, business logic, persistence, and controlled operations.
- `services/agent`: LangGraph workflows and state; calls explicitly exposed backend tools and cannot access the database directly or override backend rules.
- `services/mcp`: later, separate MCP server exposing a deliberately selected subset of capabilities; it does not replace the API.
- `packages/contracts`: shared contracts if a concrete cross-language need warrants them.
- PostgreSQL: application records; pgvector only after a defined retrieval use case.
- `infra`: local infrastructure configuration when infrastructure is introduced.
- `docs`: product, architecture, security, and AI design records.

## Data flow

For document processing, the UI submits a PDF through the API. The backend validates the request and controls storage and access. An extraction workflow may return structured candidate fields; the backend validates schema and business invariants before storing results. Uncertain fields and category suggestions go to a user review. For questions, the agent selects from bounded tools; each tool enforces permissions and returns only needed data. For sensitive actions, the system records a proposal and waits for a human decision before execution.

## AI boundaries

The model proposes interpretations and responses, not authoritative financial calculations or permissions. The API validates all model-derived data and applies deterministic rules. Tools are narrowly scoped, typed, and permission checked. Models receive only data required for the task. No model gets credentials, direct database access, arbitrary SQL execution, or an implicit ability to perform a financial action.

## Current versus future

Phase 1 was documentation only. Phase 2 added the FastAPI backend and PostgreSQL persistence, with local PostgreSQL provided through Docker Compose and authentication included from the first API slice. The initial authentication approach is application-managed accounts, Argon2 password hashes, and signed bearer access tokens that expire after 15 minutes. There is no public registration; a local demo account with synthetic invoices is created through a seed command that reads its password from the environment. Phase 3 added the Next.js frontend, which reaches the API through a same-origin `/api` proxy and keeps the access token in `sessionStorage`. Approval API and UI are planned for Phase 7. Phase 4 started with PDF upload: the API checks the file, stores it in a local directory outside Git, and keeps its metadata in PostgreSQL (see [ADR 0002](adr/0002-document-storage.md)). The API also extracts invoice fields with a single Claude request and stores them as an unverified draft (see [ADR 0003](adr/0003-invoice-extraction.md)). Each time a draft is read, deterministic checks add warnings with evidence: amounts that do not add up, a future issue date, and possible duplicates among the owner's invoices. Warnings never change or block anything. Each draft also gets an expense category suggestion with a confidence: the category the user last chose for the same supplier, otherwise a keyword rule on the supplier name, otherwise the model's own guess from the same extraction request, with its confidence capped at 0.9 and checked to lie between 0 and 1. Below a confidence of 0.8 the user must choose the category; a confirmed invoice keeps the suggestion next to the chosen category, so corrections stay visible and become the history for the next suggestion. An invoice is created from a draft only when the user confirms the reviewed fields; it is linked to its document, one document gives at most one invoice, and the draft keeps the values the model proposed. The review screen, agent workflows, advanced AI infrastructure, quality/security hardening, and deployment follow the roadmap in README. Redis is optional for an actual cache or asynchronous workload; pgvector is conditional on a concrete RAG need.
