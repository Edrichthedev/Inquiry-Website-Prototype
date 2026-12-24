# Setup — Arch Linux

Arch is rolling-release, so package versions move quickly; the commands below
assume a current system. MariaDB runs under systemd and the backend runs in a
virtualenv.

Run commands from the repository root unless a step says otherwise.

---

## 1. Install the tools

```bash
sudo pacman -Syu --needed python python-pip git mariadb
```

`python` on Arch is always the latest stable release (3.13 or newer), which is
fine for this stack.

Initialize the data directory only if it is empty (a fresh install):

```bash
sudo mariadb-install-db --user=mysql --basedir=/usr --datadir=/var/lib/mysql
```

Enable and start the service now and at boot:

```bash
sudo systemctl enable --now mariadb
systemctl status mariadb --no-pager
```

Optional, recommended: remove anonymous users and the test database.

```bash
sudo mariadb-secure-installation
```

---

## 2. Create the database and application user

The `root` account authenticates through the Unix socket, so `sudo mariadb`
works without a password:

```bash
sudo mariadb
```

Run this SQL (replace `change-me`; reuse the same value in `backend/.env`):

```sql
CREATE DATABASE IF NOT EXISTS classquery
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'classquery'@'localhost' IDENTIFIED BY 'change-me';
GRANT ALL PRIVILEGES ON classquery.* TO 'classquery'@'localhost';
FLUSH PRIVILEGES;

EXIT;
```

Apply the schema:

```bash
mariadb -u classquery -p classquery < database/schema.sql
mariadb -u classquery -p classquery -e "SHOW TABLES;"
```

Expected output: `inquiries`, `notifications`, `users`.

---

## 3. Set up the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements-dev.txt
```

Create the local configuration, then set the password you chose above:

```bash
cp .env.example .env
${EDITOR:-nano} .env
```

```ini
CLASSQUERY_DATABASE_URL=mysql+aiomysql://classquery:change-me@127.0.0.1:3306/classquery
```

Password characters that are not URL-safe (`@`, `:`, `/`, `#`, `%`) must be
percent-encoded, or keep the password to letters, digits, `-` and `_`.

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

Stop with `Ctrl+C`, then run the smoke tests:

```bash
pytest -q
```

### Frontend-only preview

To work on the browser-only prototype without the backend:

```bash
python -m http.server 5500 --directory frontend
```

Then open <http://127.0.0.1:5500/>.

---

## 5. Daily workflow

```bash
systemctl status mariadb
cd backend && source .venv/bin/activate
uvicorn app.main:app --reload
```

Handy commands:

```bash
sudo systemctl restart mariadb
sudo systemctl stop mariadb
journalctl -u mariadb -e
```

---

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `Job for mariadb.service failed` | Run `journalctl -u mariadb -e`. A common cause is an uninitialized data dir: run `sudo mariadb-install-db --user=mysql --basedir=/usr --datadir=/var/lib/mysql`. |
| `mariadb-install-db: command not found` | The `mariadb` package is not installed (`pacman -S mariadb`). |
| `ERROR 1698 (28000): Access denied for user 'root'@'localhost'` | Use `sudo mariadb` instead of `mariadb -u root -p`. |
| `ERROR 1045 (28000): Access denied for user 'classquery'@'localhost'` | `.env` password ≠ SQL password, or the user does not exist. Re-run `CREATE USER`/`GRANT` in `sudo mariadb`. |
| `Can't connect to local server through socket '/run/mysqld/mysqld.sock'` | Service stopped: `sudo systemctl start mariadb`. |
| `/api/health` returns 503 | Backend up, DB rejected. Try `mariadb -u classquery -p classquery -e "SELECT 1;"` and re-check `CLASSQUERY_DATABASE_URL`. |
| `ModuleNotFoundError: No module named 'app'` | Run `uvicorn`/`pytest` from `backend/`. |
| `ModuleNotFoundError: No module named 'aiomysql'` | Install deps inside the activated virtualenv. |
| `externally-managed-environment` from pip | You are outside the virtualenv; `source .venv/bin/activate` first. |
| `Address already in use` on port 8000 | Use `--port 8001`, or find the process with `ss -ltnp \| grep 8000`. |
