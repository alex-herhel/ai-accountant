# AI Design

This document describes planned controls, not implemented agents.

## Workflows and state

LangGraph is the intended orchestration layer when agent functionality is built. Keep workflows task-specific: invoice extraction, expense categorization, anomaly explanation, and financial question answering. State should contain only the task identifier, authorized input references, validated intermediate results, uncertainty/errors, and review status. Avoid placing secrets or unnecessary full documents in agent state. Persisted state and retention rules need definition with the backend phase.

## Tools

Agent tools are explicit backend operations, not generic database access. Planned examples include retrieving authorized invoice summaries, querying approved aggregate expense views, and submitting a proposed action for review. Tools validate arguments, enforce permissions, limit returned fields/results, and return typed data. They must not expose arbitrary SQL, credentials, unrestricted filesystem access, or direct payment execution.

## Prompts and outputs

System prompts will state the task, allowed tools, data limits, output schema, uncertainty behavior, and requirement to defer consequential actions for approval. Prompts guide behavior but do not enforce security; backend controls remain authoritative. Treat every model response as untrusted: parse into Pydantic schemas, reject malformed results, and apply deterministic business checks. Do not embed secrets or treat prompt text as an authorization boundary.

## Routing and fallback

Route by task needs such as structured extraction quality, reasoning complexity, latency, and cost. The concrete models, thresholds, and providers are undecided. Record model identity and usage when routing is implemented. On timeout, invalid output, or provider failure, use a bounded retry/fallback policy or return a reviewable failure; never convert failure into an assumed financial value.

## RAG and vector search

Introduce embeddings and pgvector only for a defined retrieval problem that ordinary indexed queries cannot serve well, such as finding relevant policy text or document passages. Keep structured financial totals and filters in deterministic SQL/API queries. Scope retrieval by authorization, retain source references, and evaluate retrieval quality before relying on results.

## MCP

A separate MCP server may later expose selected, narrow tools for compatible clients. It remains behind controlled backend capabilities, uses the same authorization and validation model, and is not a replacement for the application API. Exact transport, authentication, and exposed tools are future decisions.

## Human review

Low-confidence categorization and ambiguous extraction require review according to defined thresholds. Sensitive or financially significant actions require explicit approval regardless of model confidence or technical simplicity. Record the proposal, initiator, approver, timestamps, and result; execute only after authorization and approval checks.
