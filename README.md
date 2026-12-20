# AI Accountant

AI Accountant is a portfolio demonstration of an AI-assisted financial operations workflow for accountants. It uses synthetic data only and is not a certified accounting platform.

## Goals

Demonstrate practical AI engineering within a conventional business application: document extraction, expense categorization, anomaly detection, controlled financial-data question answering, and preparation of actions for human approval. Deterministic validation and backend authorization remain authoritative.

## Planned capabilities

- Process invoice PDFs and validate extracted supplier, invoice, date, currency, subtotal, tax, and total fields.
- Categorize expenses with confidence scores and route uncertain results for review.
- Flag possible duplicate invoices and inconsistencies with explainable deterministic rules.
- Answer financial questions through explicitly defined backend tools.
- Prepare sensitive actions for approval and record decisions in an audit log.
- Route model tasks, validate outputs, and observe usage, quality, and cost.

## Planned stack

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, and TanStack Query; Python 3.12+, FastAPI, Pydantic, SQLAlchemy, and Alembic; PostgreSQL; Claude API and LangGraph. A separate MCP server, pgvector, Redis, and Langfuse are later-phase options. Dependencies and infrastructure will be introduced only when needed.

## Status

Phases 1 (foundation), 2 (backend and database), and 3 (frontend) are complete. The application has an authenticated FastAPI API with PostgreSQL persistence, and a Next.js frontend with sign-in, a dashboard, an invoice list with search, and invoice details. Phase 4 (document processing) is in progress: the API accepts PDF invoices and extracts their fields with Claude into a draft for review. There is no screen for this yet.

## Run locally

Requirements: Docker, Python 3.12+ with [uv](https://docs.astral.sh/uv/), and Node.js 22.12+.

1. Copy `.env.example` to `.env`, then set your own `AI_ACCOUNTANT_JWT_SECRET` (for example, from `openssl rand -hex 32`) and `AI_ACCOUNTANT_DEMO_PASSWORD` (at least 12 characters). To try document extraction, also set `AI_ACCOUNTANT_ANTHROPIC_API_KEY`; requests are billed to that key.

2. Start the database and the API from the repository root:

   ```bash
   docker compose up -d
   cd services/api
   uv run --env-file ../../.env alembic upgrade head
   uv run --env-file ../../.env python -m app.seed_demo_user
   uv run --env-file ../../.env uvicorn app.main:app --port 8000
   ```

   The seed command creates the demo account and adds synthetic invoices if the account has none. Running it again does not change an existing password.

3. Start the frontend in a second terminal, also from the repository root:

   ```bash
   cd apps/web
   npm ci
   npm run dev
   ```

4. Open http://localhost:3000 and sign in with the demo email and password from `.env`. API documentation is at http://localhost:8000/docs.

## Roadmap

1. Foundation: specifications, architecture, development guidance, and Git workflow.
2. Backend and database: API, persistence, migrations, and tests.
3. Frontend: sign-in, dashboard, and invoice list/details.
4. Document processing: extraction, validation, and categorization.
5. AI agent: workflows, tools, and conversational interface.
6. Advanced AI: routing, RAG, pgvector, MCP, and caching where justified.
7. Quality and security: approval API and UI, permissions, audit, evaluation, and tracing.
8. Deployment and portfolio: demo scenarios and supporting documentation.

See [Product Requirements](docs/PRD.md), [Architecture](docs/ARCHITECTURE.md), [AI Design](docs/AI_DESIGN.md), and [Security](docs/SECURITY.md).
