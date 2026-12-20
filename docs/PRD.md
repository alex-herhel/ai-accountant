# Product Requirements: AI Accountant

## Vision and users

AI Accountant demonstrates how an AI assistant can reduce routine document and review work in a small business accounting workflow while keeping business rules and consequential decisions under human control. Primary users are accountants and finance staff who review invoices, categorize expenses, investigate exceptions, and prepare actions. A reviewer or finance lead approves sensitive actions.

## Problems

Invoice details are repetitive to capture; expense categorization takes manual effort; duplicates and inconsistent values can be hard to notice; and asking questions across financial records can require ad hoc searches. Automation must expose uncertainty and evidence instead of silently changing financial records.

## Functional requirements

1. Accept invoice PDFs, retain the source, extract supplier, invoice number, issue date, currency, subtotal, tax, and total, and report missing or ambiguous values.
2. Validate extracted values and business invariants deterministically; treat model output as untrusted.
3. Suggest expense categories from supplier, description, history, and predefined rules, including confidence; route low-confidence cases to review and support corrections.
4. Flag possible duplicates and inconsistencies using deterministic rules where practical, with a useful explanation.
5. Answer supported financial questions using backend-provided tools and permission-filtered data. Unsupported requests should be declined or clarified.
6. Prepare proposed actions; require explicit approval for sensitive or financially significant operations; support approve/reject and record proposal, initiator, approver, time, and outcome.
7. Validate model responses, support task-appropriate model routing and fallback, and record usage/cost and traces when those capabilities are introduced.

## Non-functional requirements

- Backend owns authorization, validation, business logic, and database access.
- No LLM-generated arbitrary SQL or direct agent database access.
- Use synthetic financial data only; protect credentials and validate external input.
- Make automated results reviewable, explainable where flagged, and auditable for important decisions.
- Keep service boundaries and dependencies proportionate to implemented needs.
- Provide automated tests for business-critical behavior in implementation phases.

## User stories and acceptance criteria

- As an accountant, I can submit an invoice and review extracted fields. Acceptance: required fields are represented; invalid, missing, or ambiguous fields are surfaced; deterministic checks reject inconsistent totals.
- As an accountant, I can receive a category suggestion and correct it. Acceptance: suggestion includes a confidence score; configured low-confidence results require review; correction is retained.
- As a reviewer, I can inspect a duplicate/anomaly flag. Acceptance: flag states the evidence and does not silently alter a record.
- As finance staff, I can ask a supported question. Acceptance: answers use authorized backend tools and state when data cannot support an answer.
- As an approver, I can approve or reject a proposed sensitive action. Acceptance: action is not executed before approval and the decision is auditable.
- As a project maintainer, I can trace model use and validate outputs. Acceptance: model output is schema-checked, and introduced observability records usage without exposing secrets.

## Scope and non-goals

The roadmap targets a demonstrable invoice and expense workflow, controlled assistant, and approval path. It does not target certified accounting, tax or legal advice, production payment execution, replacement of an accounting system, real customer data, autonomous financial authority, or unrestricted database/SQL access. Exact approval thresholds, roles, supported currencies, and accounting rules remain to be specified as implementation needs become concrete.
