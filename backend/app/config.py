import os
from pathlib import Path
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent

load_dotenv(BACKEND_DIR / ".env")

IS_VERCEL = os.getenv("VERCEL") == "1" or bool(os.getenv("VERCEL_ENV"))


def _default_frontend_url() -> str:
    explicit = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
    if explicit:
        return explicit
    prod_host = os.getenv("VERCEL_PROJECT_PRODUCTION_URL", "").strip()
    if prod_host:
        return f"https://{prod_host}"
    preview_host = os.getenv("VERCEL_URL", "").strip()
    if preview_host:
        return f"https://{preview_host}"
    if IS_VERCEL:
        return "https://chola-demo.vercel.app"
    return "http://localhost:5173"


def _split_origins(raw: str) -> list[str]:
    origins = [item.strip().rstrip("/") for item in raw.split(",") if item.strip()]
    for host_env in ("VERCEL_PROJECT_PRODUCTION_URL", "VERCEL_URL"):
        host = os.getenv(host_env, "").strip()
        if host:
            origin = f"https://{host}"
            if origin not in origins:
                origins.append(origin)
    return origins or ["http://localhost:5173"]


class Settings:
    ADMIN_PASSWORD: str = os.getenv("ADMIN_PASSWORD", "chola@2026")
    JWT_SECRET: str = os.getenv("JWT_SECRET", "chola-dev-jwt-secret-change-me")
    JWT_EXPIRE_HOURS: int = int(os.getenv("JWT_EXPIRE_HOURS", "12"))

    FRONTEND_URL: str = _default_frontend_url()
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

    VAPID_PUBLIC_KEY: str = (
        os.getenv("VAPID_PUBLIC_KEY", "").strip().strip('"').strip("'")
    )
    VAPID_PRIVATE_KEY: str = (
        os.getenv("VAPID_PRIVATE_KEY", "").strip().strip('"').strip("'")
    )
    VAPID_SUBJECT: str = (
        os.getenv("VAPID_SUBJECT", "mailto:admin@cholafinancecapital.in")
        .strip()
        .strip('"')
        .strip("'")
    )

    _default_db = (
        "/tmp/chola_finance.db" if IS_VERCEL else "backend/data/chola_finance.db"
    )
    _db_env: str = os.getenv("DATABASE_PATH", _default_db)
    DATABASE_PATH: Path = (
        Path(_db_env) if Path(_db_env).is_absolute() else PROJECT_ROOT / _db_env
    )
    VAPID_CACHE_PATH: Path = (
        Path("/tmp/vapid_keys.json")
        if IS_VERCEL
        else BACKEND_DIR / "data" / "vapid_keys.json"
    )

    @property
    def admin_panel_url(self) -> str:
        return f"{self.FRONTEND_URL}/admin"


settings = Settings()
