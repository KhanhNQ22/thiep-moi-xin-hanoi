from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "thiep_moi_xin_hanoi"
    # Absolute path so seed.py and uvicorn share one DB regardless of the working directory
    database_url: str = f"sqlite:///{(Path(__file__).resolve().parents[2] / 'dev.db').as_posix()}"
    secret_key: str = "dev-only-secret-change-me-in-production-0123456789"
    access_token_minutes: int = 60 * 24 * 7
    cors_origins: str = "http://localhost:3000"
    # Optional regex for extra allowed origins, e.g. Vercel preview URLs: https://.*\.vercel\.app
    cors_origin_regex: str = ""
    site_url: str = "http://localhost:3000"

    # Admin bootstrap (used by seed.py)
    admin_email: str = "admin@example.com"
    admin_password: str = "Admin@12345"

    # Firebase (optional): path to service-account JSON
    firebase_credentials: str = ""

    # Storage: S3 if bucket set, else local ./uploads
    aws_s3_bucket: str = ""
    aws_region: str = "ap-southeast-1"
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""
    upload_dir: str = "uploads"
    max_upload_mb: int = 5

    # Billing / VietQR
    card_price_vnd: int = 199000
    trial_days: int = 3
    bank_bin: str = "970436"
    bank_account_no: str = "0000000000"
    bank_account_name: str = "NGUYEN VAN A"

    @field_validator("database_url")
    @classmethod
    def _normalize_db_url(cls, v: str) -> str:
        # Hosted Postgres (Neon, Render, Heroku...) gives "postgres://" or "postgresql://";
        # SQLAlchemy needs the psycopg (v3) driver name.
        for prefix in ("postgres://", "postgresql://"):
            if v.startswith(prefix):
                return "postgresql+psycopg://" + v[len(prefix):]
        return v

    @property
    def cors_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
