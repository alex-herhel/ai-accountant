---
name: new-backend-area
description: Create or extend a business-area folder in backend/app (router, service, models, schemas, constants, tests). Use when adding a backend feature that does not fit an existing folder, or a new endpoint, table, or migration.
---

# New backend area

1. Check the existing folders in `backend/app/` first. Add to one of them when the feature belongs there; create a new folder only for a new business area.
2. Create `backend/app/<area>/` with `__init__.py` and only the files it needs:
   - `router.py`: accepts the request, calls the service, returns the response. No logic.
   - `service.py`: business logic, small functions that do one thing.
   - `models.py`: SQLAlchemy tables. Reference other tables through foreign keys to their columns.
   - `schemas.py`: Pydantic request and response models with validation.
   - `constants.py`: limits, messages, and values that need context.
   - `test_<area>.py`: tests next to the code, using the fixtures from `backend/app/conftest.py`.
3. Every endpoint for user data uses `CurrentUser` and returns only the owner's records. Use `Database` from `app.core.database` for the session.
4. Connect a new router in `backend/app/main.py`.
5. For a new or changed table:
   - import the models module in `backend/migrations/env.py`;
   - add a migration in `backend/migrations/versions/` with the next number, writing literal values instead of importing constants;
   - run `uv run alembic upgrade head` and `uv run alembic check` against a database.
6. Money uses `Decimal`, never `float`. Treat model output and uploaded files as untrusted and validate them.
7. From `backend/`, run `uv run pytest`. Check that the API contract still matches the PRD and the architecture documents.
