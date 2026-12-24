# Setup — Debian / Ubuntu

Tested against Debian 12 (bookworm) and Ubuntu 24.04. MariaDB runs as a systemd
service; the backend runs in a virtualenv and also serves the frontend.

Run commands from the repository root unless a step says otherwise.

---

## 1. Install the tools

```bash
sudo apt update
sudo apt install -y python3 python3-venv python3-pip git mariadb-server
```

Check versions:

```bash
python3 --version        # 3.11+ (Debian 12 ships 3.11, Ubuntu 24.04 ships 3.12)
mariadb --version
```

Enable and start MariaDB now and on boot:

```bash
sudo systemctl enable --now mariadb
systemctl status mariadb --no-pager
```

---

## 2. Create the database and application user

On Debian/Ubuntu the MariaDB `root` account authenticates through the Unix
socket, so `sudo mariadb` works without a password:

```bash
sudo mariadb
```

Run this SQL (replace `change-me`; reuse the same password in `backend/.env`):

```sql
CREATE DATABASE IF NOT EXISTS classquery
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'classquery'@'localhost' IDENTIFIED BY 'change-me';
GRANT ALL PRIVILEGES ON classquery.* TO 'classquery'@'localhost';
FLUSH PRIVILEGES;

EXIT;
```

The backend connects over TCP to `127.0.0.1`, which MariaDB resolves to
`localhost`, so one grant is enough on Linux.

Apply the schema:

```bash
mariadb -u classquery -p classquery < database/schema.sql
mariadb -u classquery -p classquery -e "SHOW TABLES;"
```

Expected output: `inquiries`, `notifications`, `users`.

> Optional hardening: `sudo mariadb-secure-installation` removes anonymous
> users and the test database. Safe to run, but not required for local work.

---

## 3. Set up the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements-dev.txt
```

Create the local configuration and put the database password you just chose into
`CLASSQUERY_DATABASE_URL`:

```bash
cp .env.example .env
${EDITOR:-nano} .env
```

```ini
CLASSQUERY_DATABASE_URL=mysql+aiomysql://classquery:change-me@127.0.0.1:3306/classquery
```

Password characters that are not URL-safe (`@`, `:`, `/`, `#`, `%`) must be
percent-encoded, or use only letters, digits, `-` and `_` in the password.

Load the demo data (optional):

```bash
python scripts/seed_demo.py
```

---

## 4. Run the app

```bash
uvicorn app.main:app --reload --port 8000
```

| URL                                | Purpose                        |
| ---------------------------------- | ------------------------------ |
| <http://127.0.0.1:8000/>           | Frontend app                   |
| <http://127.0.0.1:8000/docs>       | Interactive API documentation  |
| <http://127.0.0.1:8000/api/health> | Database connectivity check    |

`/api/health` returns `{"status":"ok","database":"up"}` when the database is
reachable, otherwise `503`.

Stop with `Ctrl+C`. Run the smoke tests with:

```bash
pytest -q
```

### Frontend-only preview

To work on the original browser-only prototype without the backend:

```bash
python3 -m http.server 5500 --directory frontend
```

Then open <http://127.0.0.1:5500/>.

---

## 5. Daily workflow

```bash
sudo systemctl status mariadb      # database up?
cd backend && source .venv/bin/activate
uvicorn app.main:app --reload
```

Handy commands:

```bash
sudo systemctl restart mariadb     # restart the database
sudo systemctl stop mariadb        # stop it
journalctl -u mariadb -e           # MariaDB logs
```

If `uvicorn` is not on PATH, the virtualenv is not active — `source
.venv/bin/activate` fixes that.

---

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `Job for mariadb.service failed` | `journalctl -u mariadb -e`; often a corrupted data dir or permissions on `/var/lib/mysql`. |
| `ERROR 1698 (28000): Access denied for user 'root'@'localhost'` | Use `sudo mariadb` (socket auth) instead of `mariadb -u root -p`. |
| `ERROR 1045 (28000): Access denied for user 'classquery'@'localhost'` | `.env` password ≠ SQL password, or the user was not created. Re-run the `CREATE USER`/`GRANT` block in `sudo mariadb`. |
| `Can't connect to local server through socket '/run/mysqld/mysqld.sock'` | MariaDB is not running: `sudo systemctl start mariadb`. |
| `ERROR 2002 (HY000)` from the client | Same as above; confirm with `systemctl status mariadb`. |
| `/api/health` returns 503 | Backend is up but the DB rejects it. Test `mariadb -u classquery -p classquery -e "SELECT 1;"`, then check `CLASSQUERY_DATABASE_URL`. |
| `ModuleNotFoundError: No module named 'app'` | Run `uvicorn`/`pytest` from `backend/`. |
| `ModuleNotFoundError: No module named 'aiomysql'` | `pip install -r requirements.txt` inside the activated virtualenv. |
| `Address already in use` on port 8000 | Another server is running; use `--port 8001` or stop the other process (`ss -ltnp \| grep 8000`). |
| `error: externally-managed-environment` from pip | You are outside the virtualenv; activate it (or install with `apt`, not pip). |
