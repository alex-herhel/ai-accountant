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

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, and TanStack Query; Python 3.12+, FastAPI, Pydantic, SQLAlchemy, and Alembic; PostgreSQL; OpenAI API and LangGraph. A separate MCP server, pgvector, Redis, and Langfuse are later-phase options. Dependencies and infrastructure will be introduced only when needed.

## Status

Phase 1 (foundation) documentation is prepared for review. This repository currently contains project documentation only; application behavior described here is planned, not implemented. Begin Phase 2 after review and merge of the foundation changes.

## Roadmap

1. Foundation: specifications, architecture, development guidance, and Git workflow.
2. Backend and database: API, persistence, migrations, and tests.
3. Frontend: dashboard, invoice list/details, and approvals.
4. Document processing: extraction, validation, and categorization.
5. AI agent: workflows, tools, and conversational interface.
6. Advanced AI: routing, RAG, pgvector, MCP, and caching where justified.
7. Quality and security: approvals, permissions, audit, evaluation, and tracing.
8. Deployment and portfolio: demo scenarios and supporting documentation.

See [Product Requirements](docs/PRD.md), [Architecture](docs/ARCHITECTURE.md), [AI Design](docs/AI_DESIGN.md), and [Security](docs/SECURITY.md).
