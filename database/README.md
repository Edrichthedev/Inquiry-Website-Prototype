# Database

MariaDB holds the durable copy of `users`, `inquiries` and `notifications`.

- `schema.sql` — canonical table definitions. It creates tables only, so the
  database and application user must exist first (see the setup docs).
- `seed.sql` — intentionally absent: demo rows include password hashes, so
  `backend/scripts/seed_demo.py` inserts them instead.
- `migrations/` — placeholders for versioned migrations. The project currently
  applies `schema.sql` directly; add Alembic here when the schema starts
  changing after release.

Apply the schema (as the application user):

```bash
mariadb -u classquery -p classquery < database/schema.sql
```

Start over during development (destroys all data):

```bash
mariadb -u root -p -e "DROP DATABASE IF EXISTS classquery;"
```

Then repeat the bootstrap steps from your platform's setup doc.
