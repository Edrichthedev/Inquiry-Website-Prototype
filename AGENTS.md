# AGENTS.md

## Project snapshot
- Three-layer monorepo: vanilla JS frontend (`frontend/`), FastAPI backend (`backend/`), MariaDB schema (`database/`).
- No frontend build step, package manager, or CI. Backend uses pip + a virtualenv (`backend/requirements*.txt`, config in `backend/pyproject.toml`).
- Read `docs/architecture.md` for structure and API notes; platform setup is in `docs/setup-windows.md`, `docs/setup-debian.md`, `docs/setup-arch.md`.

## Run / verify
- Backend (from `backend/`, with `.venv` active): `uvicorn app.main:app --reload` serves the API at `/api`, docs at `/docs`, and `frontend/` at `/` (same origin).
- Frontend-only prototype: `python3 -m http.server 5500 --directory frontend`.
- Smoke tests (no database): `cd backend && pytest -q`.
- Lint: `cd backend && ruff check .`
- Database bootstrap (MariaDB running): `mariadb -u classquery -p classquery < database/schema.sql`, then `cd backend && python scripts/seed_demo.py`.
- UI verification is manual: sign in, navigate views, submit/respond to inquiries, confirm notifications/state updates.

## Frontend (`frontend/`)
- `index.html` is a shell (mount nodes `#app`, `#toast-region`, font links, loads `style.css` and `app.js` with `defer`).
- `app.js` is a single IIFE with all state, seed data, persistence, rendering, and event handling.
  - Routes are internal UI state (`ui.route`: `dashboard|inquiries|notifications|new|detail`); navigation uses delegated `data-action`/`data-route` clicks.
  - Rendering is full replacement (`app.innerHTML = ...` via `render()`/`renderShell()`); delegation is attached to `#app` once at startup.
  - Demo data is seeded on first load and stored in `localStorage` under `classquery_demo_data_v1`; the session user id is in `classquery_demo_session`.
- `style.css` holds all styling; class names are tightly coupled to markup emitted by `app.js`.
- The frontend still runs as a localStorage demo and does not call the API yet. When wiring it up, add a small API client module and keep the localStorage demo path working until the switch is complete.

## Backend (`backend/app/`)
- `main.py` exposes `create_app()`; routers mount under `settings.api_prefix` (`/api`), then `StaticFiles` mounts `frontend/` at `/` so `/api/*` and `/docs` take precedence.
- `config.py` reads `CLASSQUERY_*` env vars or `backend/.env` (`backend/.env.example` is the template; never commit `.env`).
- `db.py` owns the async engine and `get_session`. Routers commit explicitly and `await session.rollback()` on `SQLAlchemyError` before raising `HTTPException`.
- Layering: routers (HTTP) -> schemas (validation) -> models (SQLAlchemy). Keep business vocabulary in `domain.py`.
- Models mirror `database/schema.sql`; the ORM does **not** create tables. Change schema and models together.
- New endpoints: add a router module exporting `router`, register it in `main.py`, add request/response schemas, and add a smoke test in `backend/tests/` (override `get_session`).
- `scripts/seed_demo.py` inserts demo users (password `demo123`) and is safe to re-run; it hashes passwords via `app.security`.

## Domain / data quirks
- Demo accounts: students `ava@`, `noah@`, `mia@classquery.demo` (numbers `2024001`–`2024003`), teacher `teacher@classquery.demo`; password `demo123`.
- Core tables/entities: `users`, `inquiries`, `notifications`. Statuses: `Pending|In Progress|Answered|Closed`. Categories are fixed in `CATEGORIES`.
- Status/category values are duplicated in `backend/app/domain.py`, ENUMs in `database/schema.sql`, and `CATEGORIES`/`STATUSES` in `frontend/app.js`. Update all three together.
- Inquiry validation bounds (subject 4–120 chars, body 10–2000 chars) are mirrored in `frontend/app.js` and `backend/app/schemas/`.

## Change guidelines
- When changing UI, keep `render*` output and `data-action`/`data-*` hooks aligned with delegated handlers in `app.js`.
- No secrets in the repo: credentials belong in `backend/.env`; demo passwords remain hardcoded demo constants only.
- If you change persisted frontend shape/keys, handle invalid stored data safely (the loader throws and shows a recovery message).
- If the schema changes after any shared deployment, add a migration under `database/migrations/` instead of editing `schema.sql` alone.
- `__pycache__`, `.venv`, `.pytest_cache`, `.ruff_cache`, and `.env` are gitignored; do not commit them.
