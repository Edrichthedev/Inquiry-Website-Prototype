# Setup — Windows 10 / 11

Everything runs locally: MariaDB as a Windows service, the FastAPI backend in a
virtualenv, and the frontend served by the backend.

Commands are shown for **PowerShell** unless stated otherwise. Run them from the
repository root (`C:\path\to\Inquiry-Website-Prototype`) unless a step says
otherwise.

---

## 1. Install the tools

### Python 3.11+

```powershell
winget install --id Python.Python.3.12 -e
```

Or download the installer from <https://www.python.org/downloads/windows/> and
tick **Add python.exe to PATH**.

Close and reopen the terminal, then check:

```powershell
py --version
```

`py` is the Windows Python launcher and is the most reliable way to call Python
when several versions are installed.

### MariaDB 10.6+

```powershell
winget install --id MariaDB.Server -e
```

If that package id is not found, run `winget search mariadb` and install the
server package it lists, or use the MSI installer from
<https://mariadb.org/download/?t=mariadb&os=windows>.

During the MSI install:

- keep the default port **3306**;
- set a **root password** and write it down;
- keep the service name **MariaDB** and enable "Install as service";
- enable "Use UTF8 as default server's character set" (optional, the schema sets
  its own collation).

Check the service is running:

```powershell
Get-Service MariaDB
```

If it is stopped:

```powershell
Start-Service MariaDB
```

### Git

```powershell
winget install --id Git.Git -e
```

### Add the MariaDB client to PATH (if `mariadb` is not found)

Default location is `C:\Program Files\MariaDB 11.4\bin`. Add it to the *user*
PATH once, then reopen the terminal:

```powershell
$mariadbBin = "C:\Program Files\MariaDB 11.4\bin"
[Environment]::SetEnvironmentVariable(
  "Path",
  [Environment]::GetEnvironmentVariable("Path", "User") + ";$mariadbBin",
  "User"
)
mariadb --version
```

---

## 2. Create the database and application user

Open a MariaDB shell as root (it asks for the root password set during install):

```powershell
mariadb -u root -p
```

Run this SQL. Replace `change-me` with a password of your own and use the same
value in `backend\.env` later.

```sql
CREATE DATABASE IF NOT EXISTS classquery
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'classquery'@'localhost' IDENTIFIED BY 'change-me';
CREATE USER IF NOT EXISTS 'classquery'@'127.0.0.1' IDENTIFIED BY 'change-me';

GRANT ALL PRIVILEGES ON classquery.* TO 'classquery'@'localhost';
GRANT ALL PRIVILEGES ON classquery.* TO 'classquery'@'127.0.0.1';
FLUSH PRIVILEGES;

EXIT;
```

Both host entries are created because Windows may resolve `localhost` to either
name depending on `skip_name_resolve`. Having both avoids "Access denied" later.

Apply the schema (from the repository root):

```powershell
mariadb -u classquery -p classquery < database\schema.sql
```

`mariadb` prints a password prompt. Verify the tables exist:

```powershell
mariadb -u classquery -p classquery -e "SHOW TABLES;"
```

You should see `inquiries`, `notifications`, `users`.

---

## 3. Set up the backend

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements-dev.txt
```

If PowerShell refuses to run the activation script with *"running scripts is
disabled on this system"*, allow local scripts for your user once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

(Command Prompt alternative: `.\.venv\Scripts\activate.bat`.)

Create your local configuration and set the database password you chose above:

```powershell
Copy-Item .env.example .env
notepad .env
```

The important line is:

```ini
CLASSQUERY_DATABASE_URL=mysql+aiomysql://classquery:change-me@127.0.0.1:3306/classquery
```

Password characters that are not URL-safe (`@`, `:`, `/`, `#`, `%`) must be
percent-encoded, or pick a password made of letters, digits, `-` and `_`.

Load the demo data (optional but recommended):

```powershell
python scripts\seed_demo.py
```

---

## 4. Run the app

```powershell
uvicorn app.main:app --reload --port 8000
```

| URL                              | Purpose                          |
| -------------------------------- | -------------------------------- |
| <http://127.0.0.1:8000/>         | Frontend app                     |
| <http://127.0.0.1:8000/docs>     | Interactive API documentation    |
| <http://127.0.0.1:8000/api/health> | Database connectivity check    |

`/api/health` should return `{"status":"ok","database":"up"}`. A `503` means the
backend is running but cannot reach MariaDB — check the service and `.env`.

Stop the server with `Ctrl+C`.

Run the smoke tests:

```powershell
pytest -q
```

---

## 5. Daily workflow

```powershell
Get-Service MariaDB            # confirm the database service is up
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload
```

To restart the database after changing settings:

```powershell
Restart-Service MariaDB
```

To make sure MariaDB starts with Windows:

```powershell
Set-Service -Name MariaDB -StartupType Automatic
```

---

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `'python' is not recognized` | Use `py` instead of `python`, or reinstall Python with "Add to PATH". |
| `'mariadb' is not recognized` | Add `C:\Program Files\MariaDB <version>\bin` to PATH (step 1) and reopen the terminal. |
| `Activate.ps1 cannot be loaded because running scripts is disabled` | `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` |
| `(1045) Access denied for user 'classquery'@'localhost'` | Password in `.env` differs from the SQL `IDENTIFIED BY` value, or the host grant is missing. Re-run the `CREATE USER`/`GRANT` block. |
| `(2003) Can't connect to MySQL server on '127.0.0.1'` | MariaDB service is stopped: `Start-Service MariaDB`. Also check nothing else uses port 3306 (`Get-NetTCPConnection -LocalPort 3306`). |
| `/api/health` returns 503 | Service up but credentials/schema wrong. Try `mariadb -u classquery -p classquery -e "SELECT 1;"`. |
| `ModuleNotFoundError: No module named 'app'` | You are not in `backend/`, or the virtualenv is not active. |
| `ModuleNotFoundError: No module named 'aiomysql'` | `pip install -r requirements.txt` with the virtualenv active. |
| Port 8000 already in use | Run `uvicorn app.main:app --reload --port 8001`; also update `CLASSQUERY_CORS_ORIGINS` if you call the API from a separately served frontend. |
