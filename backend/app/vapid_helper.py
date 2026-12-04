import base64
import json
from typing import Any

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec

from .config import settings


def _generate_vapid_keypair() -> tuple[str, str]:
    """Generate a P-256 EC keypair encoded as unpadded URL-safe base64 for Web Push."""
    private_key = ec.generate_private_key(ec.SECP256R1())
    raw_public = private_key.public_key().public_bytes(
        encoding=serialization.Encoding.X962,
        format=serialization.PublicFormat.UncompressedPoint,
    )
    raw_private = private_key.private_numbers().private_value.to_bytes(32, "big")
    public_b64 = base64.urlsafe_b64encode(raw_public).decode("ascii").rstrip("=")
    private_b64 = base64.urlsafe_b64encode(raw_private).decode("ascii").rstrip("=")
    return public_b64, private_b64


def is_valid_vapid_public_key(public_key: str) -> bool:
    """Checks that public_key decodes to a 65-byte uncompressed P-256 EC point."""
    cleaned = (public_key or "").strip()
    if not cleaned:
        return False
    try:
        padding = "=" * ((4 - (len(cleaned) % 4)) % 4)
        decoded = base64.urlsafe_b64decode((cleaned + padding).encode("ascii"))
        return len(decoded) == 65 and decoded[0] == 0x04
    except Exception:
        return False


def get_vapid_keys_with_source() -> tuple[str, str, str, str]:
    """
    Returns (public_key, private_key, subject, source).
    source is 'env', 'cache', or 'generated'.
    """
    if settings.VAPID_PUBLIC_KEY and settings.VAPID_PRIVATE_KEY:
        return (
            settings.VAPID_PUBLIC_KEY,
            settings.VAPID_PRIVATE_KEY,
            settings.VAPID_SUBJECT,
            "env",
        )

    cache_path = settings.VAPID_CACHE_PATH
    if cache_path.exists():
        try:
            data = json.loads(cache_path.read_text(encoding="utf-8"))
            if data.get("public_key") and data.get("private_key"):
                return (
                    data["public_key"],
                    data["private_key"],
                    settings.VAPID_SUBJECT,
                    "cache",
                )
        except Exception:
            pass

    public_key, private_key = _generate_vapid_keypair()
    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(
        json.dumps({"public_key": public_key, "private_key": private_key}, indent=2),
        encoding="utf-8",
    )
    return public_key, private_key, settings.VAPID_SUBJECT, "generated"


def get_vapid_keys() -> tuple[str, str, str]:
    public_key, private_key, subject, _ = get_vapid_keys_with_source()
    return public_key, private_key, subject


def get_vapid_health_summary() -> dict[str, Any]:
    public_key, _, _, source = get_vapid_keys_with_source()
    return {
        "vapid_env_configured": bool(
            settings.VAPID_PUBLIC_KEY and settings.VAPID_PRIVATE_KEY
        ),
        "source": source,
        "public_key_valid": is_valid_vapid_public_key(public_key),
        "public_key_length": len(public_key),
        "public_key_prefix": public_key[:12] if public_key else "",
        "admin_url": settings.admin_panel_url,
    }
