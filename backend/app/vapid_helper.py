import base64
import json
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


def get_vapid_keys() -> tuple[str, str, str]:
    """
    Returns (public_key, private_key, subject).
    Prefers environment variables; falls back to a persistent local dev keypair
    so mobile browser push notifications work immediately during local testing.
    """
    if settings.VAPID_PUBLIC_KEY and settings.VAPID_PRIVATE_KEY:
        return (
            settings.VAPID_PUBLIC_KEY,
            settings.VAPID_PRIVATE_KEY,
            settings.VAPID_SUBJECT,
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
                )
        except Exception:
            pass

    public_key, private_key = _generate_vapid_keypair()
    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(
        json.dumps({"public_key": public_key, "private_key": private_key}, indent=2),
        encoding="utf-8",
    )
    return public_key, private_key, settings.VAPID_SUBJECT
