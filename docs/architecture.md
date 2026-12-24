# Architecture and conventions

## Layers

```
Browser ──► FastAPI (backend/app) ──► SQLAlchemy async ──► MariaDB
              │
              └── also serves frontend/ as static files
```

- **Frontend** — plain HTML/CSS/JS with no build step. `frontend/index.html`
  loads `style.css` and `app.js`; all UI state lives in `app.js`.
- **Backend** — FastAPI app created by `create_app()` in
  `backend/app/main.py`. JSON API under `/api`, OpenAPI docs at `/docs`.
- **Database** — MariaDB. `database/schema.sql` is the canonical schema; the
  SQLAlchemy models mirror it but never create tables.

## Directories

| Path | Purpose |
| --- | --- |
| `frontend/` | Static app served at `/` when `CLASSQUERY_SERVE_FRONTEND=true`. `assets/` is for images and other static media. |
| `backend/app/config.py` | Settings object (`settings`), read from env with the `CLASSQUERY_` prefix or `backend/.env`. |
| `backend/app/db.py` | Async engine, session factory, and the `get_session` FastAPI dependency. |
| `backend/app/domain.py` | Roles, categories and statuses. Single source of truth for the vocabulary. |
| `backend/app/models/` | SQLAlchemy 2.0 models: `User`, `Inquiry`, `Notification`. |
| `backend/app/schemas/` | Pydantic models for request bodies and responses. |
| `backend/app/routers/` | One module per resource, each exporting `router`. |
| `backend/scripts/seed_demo.py` | Inserts the demo users/inquiries/notifications. |
| `backend/tests/` | Pytest smoke tests (no database required). |
| `database/` | `schema.sql`, plus `migrations/` for versioned changes later. |
| `docs/` | This file and the per-platform setup guides. |

## Request lifecycle

1. `uvicorn app.main:app` imports `main.py`, which builds the app via
   `create_app()`.
2. Routers are registered under `settings.api_prefix` (`/api`).
3. If enabled, `StaticFiles` is mounted at `/` for the frontend. The mount is
   registered last, so `/api/*` and `/docs` win over static assets.
4. Each request that needs data gets its own `AsyncSession` from `get_session`.
   Routers commit explicitly and `await session.rollback()` on failure, then
   surface an `HTTPException` — the same "persist or roll back" rule the
   frontend follows with `persistData()`.

## Data model

```
users 1 ──── * inquiries 1 ──── * notifications
  └───────────────────────────────┘
            (notifications.user_id also points at users)
```

- `users` — `role` is `student` or `teacher`; students carry `student_number`.
  `password_hash` holds an Argon2 hash produced by `app/security.py`.
- `inquiries` — owned by a student, has `category`, `subject`, `body`, optional
  `response`/`responded_at`, and `status`.
- `notifications` — one row per message for a user, optionally linked to an
  inquiry; `is_read` drives the badge.
- Status values (`Pending`, `In Progress`, `Answered`, `Closed`) and categories
  are duplicated in three places on purpose: `app/domain.py`, the `ENUM` in
  `database/schema.sql`, and `CATEGORIES`/`STATUSES` in `frontend/app.js`.
  **Change them together.**

## API surface

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness plus `SELECT 1`; `503` if the DB is down. |
| `GET` | `/api/meta` | Categories and statuses for building selects. |
| `GET` | `/api/inquiries` | Filters: `status`, `student_id`, `limit` (max 200). |
| `GET` | `/api/inquiries/{id}` | Single inquiry with its student summary. |
| `POST` | `/api/inquiries` | Creates a `Pending` inquiry; validates like the prototype (subject 4–120, body 10–2000). |
| `PATCH` | `/api/inquiries/{id}/status` | Teacher-side status change. |

## Adding a feature

1. Add or change columns in `database/schema.sql` **and** the matching model in
   `backend/app/models/`. Re-apply the schema to a fresh database (or write a
   migration in `database/migrations/`).
2. Add request/response shapes in `backend/app/schemas/`.
3. Add the route to the relevant module in `backend/app/routers/`; keep commits
   explicit and roll back on `SQLAlchemyError`.
4. Extend `backend/tests/` with a smoke test (override `get_session`).
5. Update `docs/architecture.md` when routes, tables or vocabulary change.

## Local configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `CLASSQUERY_ENVIRONMENT` | `development` | Free-form environment label. |
| `CLASSQUERY_DATABASE_URL` | `mysql+aiomysql://classquery:classquery@127.0.0.1:3306/classquery` | SQLAlchemy URL. |
| `CLASSQUERY_SQL_ECHO` | `false` | Log every SQL statement. |
| `CLASSQUERY_CORS_ORIGINS` | `http://127.0.0.1:8000,http://localhost:8000` | Comma-separated allowed origins. |
| `CLASSQUERY_SERVE_FRONTEND` | `true` | Serve `frontend/` from the API process. |

`backend/.env` is git-ignored; `backend/.env.example` is the template.

## Known gaps (next steps)

- **Auth**: login, session/JWT issuance, and removing the client-supplied
  `student_id` from `POST /api/inquiries`.
- **Frontend integration**: `frontend/app.js` still reads and writes
  `localStorage`; it needs a small API client that talks to `/api`.
- **Notifications**: create a notification when a teacher responds or changes a
  status (the prototype does this client-side today).
- **Responses**: the API does not yet let the teacher post `response` text.
- **Migrations**: introduce Alembic in `database/migrations/` once the schema is
  deployed anywhere besides a local machine.
