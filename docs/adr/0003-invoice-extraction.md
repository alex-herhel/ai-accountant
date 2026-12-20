# ADR 0003: Invoice extraction with Claude

- Status: Accepted
- Date: 2026-12-20

## Context

Phase 4 reads supplier, number, date, currency, and amounts from invoice PDFs. The initial plan named the OpenAI API without choosing a model. Model output is untrusted, and a person must review it before an invoice is created.

## Decisions

- Use the Claude API through the official SDK instead of OpenAI. The default model is Claude Haiku 5.5, chosen for its low price and replaceable with `AI_ACCOUNTANT_EXTRACTION_MODEL`.
- Send the PDF itself, so scanned documents work as well as text ones.
- Make one request with a JSON schema from `services/api`. A LangGraph workflow in `services/agent` adds nothing to a single request without tools; it stays planned for Phase 5.
- Request plain strings and validate each field in the API. An invalid, missing, or ambiguous field is left empty with a recorded reason; the other fields are kept.
- Store the result in `extractions`, separate from `invoices`, with the model and token usage. Keep one result per document, so a repeated request is not billed again.

## Alternatives and trade-offs

- A larger model may read difficult documents better, but costs more. Compare on sample documents before changing the default.
- Local text extraction would keep documents on the machine, but fails on scans and loses the layout.
- Background processing would free the request sooner, but needs a queue. One request with a 60-second timeout is enough for now.

## Consequences

Valid format does not mean a correct value: a misread digit passes these checks. Deterministic checks (4.3) and human review (4.4) remain necessary. A saved result cannot be extracted again without uploading the document again.
