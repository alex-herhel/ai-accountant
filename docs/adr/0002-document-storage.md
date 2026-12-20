# ADR 0002: Document storage

- Status: Accepted
- Date: 2026-12-20

## Context

Phase 4 processes invoice PDFs and must retain the source file. The project runs locally with synthetic data, and no deployment target is chosen yet.

## Decisions

- Store files in a local directory (`AI_ACCOUNTANT_DOCUMENTS_DIR`, default `services/api/storage/documents`), excluded from Git. Keep metadata and ownership in PostgreSQL.
- Name files by server-generated document ID. The uploaded filename is stored only as a label.
- Send the PDF as the raw request body with the filename as a query parameter. The API authenticates the user before reading the body and stops reading at the 10 MB limit, without a multipart parser dependency.

## Alternatives and trade-offs

- Files in PostgreSQL would be transactional, but would grow the database and its backups.
- Object storage suits deployment, but adds infrastructure with no current need.
- Multipart upload is more common and supports several files, but FastAPI parses the whole form before authentication runs.

## Consequences

The file and its record are not written atomically: the file is removed if the database write fails, but a crash between the two can leave an unused file. Local storage works for one API instance; revisit it, together with retention and deletion, before deployment.
