# ADR 0001: Initial architecture

- Status: Accepted as the target for phased implementation
- Date: 2026-12-20

## Context

The project should demonstrate practical AI workflows inside a business application while keeping financial data access, validation, and consequential actions controlled. Phase 1 establishes direction only; it does not implement runtime components.

## Decisions

- Use a Next.js/React/TypeScript frontend and a Python FastAPI backend. This gives a conventional web interface and a typed, validation-oriented API boundary suited to the planned Python AI services.
- Use PostgreSQL with SQLAlchemy and Alembic for structured business data and schema evolution. Defer pgvector until retrieval has a concrete use case; defer Redis until caching or asynchronous processing is needed.
- Include authentication in the first backend slice, using application-managed accounts, Argon2 password hashes, and signed bearer access tokens with a 15-minute expiry. Do not provide public registration initially; create a local demo account only through an explicit seed command that reads its password from the environment. Provide local PostgreSQL through Docker Compose.
- Keep agent workflows in a separate `services/agent` using LangGraph, with explicit backend tools. This makes orchestration state distinct from business authorization and persistence.
- Add a separate MCP service later for selected capabilities. MCP complements rather than replaces the API.
- Use Pydantic validation, deterministic business rules, and human approval to constrain model-derived data and actions.
- Introduce Docker Compose, observability, and other dependencies in the phase that needs them rather than at repository initialization.

## Alternatives and trade-offs

- A single combined service could reduce early setup, but would blur the agent/API boundary and make it easier to couple model orchestration to persistence. Separate planned services add operational complexity, so they should be introduced incrementally.
- Direct model-to-database access or generated SQL could speed up prototypes but weakens authorization and makes behavior harder to validate; controlled backend tools are chosen.
- Adding vector search or Redis immediately would demonstrate infrastructure but add maintenance without a proven need; defer both.
- A monolithic frontend/backend stack could reduce integration work, but the selected stack matches the project's portfolio goals and clear API boundary at the cost of multiple toolchains.

## Consequences and open decisions

This architecture requires API contracts and service integration to be designed as implementation proceeds. Role model, approval thresholds, storage strategy, model choices, evaluation criteria, and deployment target remain open. Revisit these decisions when concrete requirements or operational constraints are known.
