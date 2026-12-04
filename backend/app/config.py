import os
from pathlib import Path
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent

load_dotenv(BACKEND_DIR / ".env")


def _split_origins(raw: str) -> list[str]:
    origins = [item.strip().rstrip("/") for item in raw.split(",") if item.strip()]
    return origins or ["http://localhost:5173"]


class Settings:
    ADMIN_PASSWORD: str = os.getenv("ADMIN_PASSWORD", "chola@2026")
    JWT_SECRET: str = os.getenv("JWT_SECRET", "chola-dev-jwt-secret-change-me")
    JWT_EXPIRE_HOURS: int = int(os.getenv("JWT_EXPIRE_HOURS", "12"))

    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5173").rstrip("/")
    CORS_ORIGINS: list[str] = _split_origins(
        os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,https://chola-demo.vercel.app",
        )
    )

    WHATSAPP_API_TOKEN: str = os.getenv("WHATSAPP_API_TOKEN", "").strip()
    WHATSAPP_PHONE_NUMBER_ID: str = os.getenv("WHATSAPP_PHONE_NUMBER_ID", "").strip()
    ADMIN_WHATSAPP_NUMBER: str = os.getenv("ADMIN_WHATSAPP_NUMBER", "919344896035").strip()
    WHATSAPP_WEBHOOK_FALLBACK_URL: str = os.getenv(
        "WHATSAPP_WEBHOOK_FALLBACK_URL", ""
    ).strip()

    VAPID_PUBLIC_KEY: str = os.getenv("VAPID_PUBLIC_KEY", "").strip()
    VAPID_PRIVATE_KEY: str = os.getenv("VAPID_PRIVATE_KEY", "").strip()
    VAPID_SUBJECT: str = os.getenv(
        "VAPID_SUBJECT", "mailto:admin@cholafinancecapital.in"
    ).strip()

    _db_env: str = os.getenv("DATABASE_PATH", "backend/data/chola_finance.db")
    DATABASE_PATH: Path = (
        Path(_db_env) if Path(_db_env).is_absolute() else PROJECT_ROOT / _db_env
    )
    VAPID_CACHE_PATH: Path = BACKEND_DIR / "data" / "vapid_keys.json"

    @property
    def admin_panel_url(self) -> str:
        return f"{self.FRONTEND_URL}/admin"


settings = Settings()
