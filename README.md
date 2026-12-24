# ClassQuery — inquiry website

A classroom Q&A app: students submit inquiries, the teacher answers them and
students get notified. This repository contains the full stack.

| Layer     | Technology                                   | Location    |
| --------- | -------------------------------------------- | ----------- |
| Frontend  | Vanilla JS + CSS (no build step)             | `frontend/` |
| Backend   | Python 3.11+ / FastAPI / SQLAlchemy 2 (async) | `backend/`  |
| Database  | MariaDB 10.6+                                | `database/` |

## Layout

```
frontend/            static app: index.html, app.js, style.css, assets/
backend/
  app/
    main.py          FastAPI factory, CORS, static mount
    config.py        settings from env / backend/.env
    db.py            async engine + request-scoped session
    domain.py        categories, statuses, roles (shared vocabulary)
    security.py      password hashing helpers
    models/          SQLAlchemy models: users, inquiries, notifications
    schemas/         Pydantic request/response models
    routers/         health, meta, inquiries
  scripts/seed_demo.py
  tests/
  requirements.txt
database/            schema.sql and migrations/
docs/                setup guides + architecture notes
```

## Quick start

Full, copy-pasteable instructions live in the platform docs:

- [Windows](docs/setup-windows.md)
- [Debian / Ubuntu](docs/setup-debian.md)
- [Arch Linux](docs/setup-arch.md)
- [Architecture and conventions](docs/architecture.md)

Short version (once Python, MariaDB and the schema are in place):

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload
```

Then open <http://127.0.0.1:8000/> for the app, <http://127.0.0.1:8000/docs> for
the API reference, and <http://127.0.0.1:8000/api/health> to confirm the
database connection.

## Checks

From `backend/`, with the virtualenv active:

```bash
pytest -q      # smoke tests (no database required)
ruff check .   # lint
```


## Status

The frontend is still the original browser-only prototype and stores its data in
`localStorage`. The backend exposes health, meta and inquiry endpoints; wiring
the frontend to the API, authentication and notifications are the next steps
(see `docs/architecture.md`).
