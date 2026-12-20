# Security

AI Accountant is a synthetic-data demonstration, not a certified accounting platform. Security controls described here are requirements for later implementation.

## Data protection

Use synthetic invoices and financial records only. Never commit real financial documents, personal information, payment credentials, API keys, tokens, or `.env` files. Keep `.env.example` limited to placeholders. Minimize data sent to model providers and document retention/deletion behavior when storage is implemented.

## API and permissions

Authentication is part of the first backend phase, not a later add-on. Use application-managed accounts, Argon2 password hashing, and signed bearer access tokens with a 15-minute expiry. Do not provide public registration in the initial slice. A local demo account is created by an explicit seed command that reads its password from the environment; never store that password or signing secrets in source control, and never log plaintext passwords. Validate all external input and authorize every operation on the backend. Enforce access at the resource and tool boundary; UI hiding is not authorization. Use least privilege for service and provider credentials. Do not log secrets or unnecessary document contents.

## LLM and tool security

Treat prompts, uploaded documents, retrieved text, and model output as untrusted. Validate model output against schemas and deterministic business rules. Do not allow arbitrary SQL, direct database access, unrestricted tool arguments, or agent bypass of backend authorization. Tool operations must be explicit, bounded, and permission checked. Defend document and retrieval workflows against prompt injection by treating embedded instructions as data.

## Approval and audit

Require explicit human approval for sensitive or financially significant actions, independent of model confidence or apparent task simplicity. Do not execute a proposed action before approval. Record proposal, initiator, approver, timestamp, outcome, and relevant identifiers in an access-controlled audit trail. Define roles, thresholds, and audit retention before production-like behavior is introduced.

## Operational handling

Plan bounded timeouts, retries, and failure behavior for external model calls. Validate provider responses and avoid retrying consequential actions in a way that could duplicate them. Tracing and cost records must avoid secrets and unnecessary sensitive content. Production deployment, compliance, and jurisdiction-specific requirements are outside the current phase and need explicit review if scope changes.
