"""Application settings.

Values come from environment variables (prefix ``CLASSQUERY_``) or from
``backend/.env``. Every setting has a development-friendly default so the API
starts without any configuration.
"""

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_ROOT = BACKEND_DIR.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_prefix="CLASSQUERY_",
        extra="ignore",
    )

    app_name: str = "ClassQuery API"
    environment: str = "development"
    api_prefix: str = "/api"

    # SQLAlchemy URL. MariaDB is reached through the async aiomysql driver.
    database_url: str = "mysql+aiomysql://classquery:classquery@127.0.0.1:3306/classquery"
    sql_echo: bool = False

    # Comma-separated list of allowed browser origins for the API.
    cors_origins: str = "http://127.0.0.1:8000,http://localhost:8000"

    # When true the API also serves frontend/ so one process runs the whole app.
    serve_frontend: bool = True
    frontend_dir: Path = PROJECT_ROOT / "frontend"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
