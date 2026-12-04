import sqlite3
import threading
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Iterator, Optional

from .config import settings
from .schemas import InquiryCreate, InquiryOut, LeadStatus

_init_lock = threading.Lock()
_initialized_db_path: Optional[str] = None

SEED_INQUIRIES = [
    {
        "id": "lead-seed-301",
        "reference_code": "CFC-TN-4012",
        "name": "Senthilkumar Natarajan",
        "loan_amount": 1200,
        "property_confirmed": 1,
        "property_value": 2800,
        "business_type": "Textile, Apparel & Spinning Mill",
        "contact_number": "9842211450",
        "whatsapp_number": "9842211450",
        "district": "Coimbatore",
        "locality": "Avinashi Road Industrial Corridor",
        "notes": "Working capital expansion backed by 4.2-acre spinning mill and commercial frontage.",
        "status": "New",
        "created_at": "2026-12-04T04:15:00+00:00",
        "updated_at": "2026-12-04T04:15:00+00:00",
    },
    {
        "id": "lead-seed-302",
        "reference_code": "CFC-TN-4011",
        "name": "Meenakshi Sundaram R.",
        "loan_amount": 4500,
        "property_confirmed": 1,
        "property_value": 9800,
        "business_type": "Real Estate & Infrastructure Development",
        "contact_number": "9840187234",
        "whatsapp_number": "9840187234",
        "district": "Chennai",
        "locality": "OMR Thoraipakkam IT Corridor",
        "notes": "Bridge finance for Grade-A commercial complex completion; clear single-title patta.",
        "status": "Checked",
        "created_at": "2026-12-03T11:15:00+00:00",
        "updated_at": "2026-12-03T15:20:00+00:00",
    },
    {
        "id": "lead-seed-303",
        "reference_code": "CFC-TN-4010",
        "name": "Aravindhan Balasubramanian",
        "loan_amount": 350,
        "property_confirmed": 1,
        "property_value": 800,
        "business_type": "Healthcare, Hospitals & Pharma",
        "contact_number": "9443190876",
        "whatsapp_number": "9443190876",
        "district": "Madurai",
        "locality": "KK Nagar Main Road",
        "notes": "Multi-speciality diagnostic wing backed by owned hospital commercial property.",
        "status": "Contacted",
        "created_at": "2026-12-02T09:05:00+00:00",
        "updated_at": "2026-12-02T14:30:00+00:00",
    },
]


def _open_raw_connection() -> sqlite3.Connection:
    settings.DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(settings.DATABASE_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    global _initialized_db_path
    target = str(settings.DATABASE_PATH)
    with _init_lock:
        conn = _open_raw_connection()
        try:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS inquiries (
                    id TEXT PRIMARY KEY,
                    reference_code TEXT NOT NULL,
                    name TEXT NOT NULL,
                    loan_amount INTEGER NOT NULL,
                    property_confirmed INTEGER NOT NULL,
                    property_value INTEGER NOT NULL,
                    business_type TEXT NOT NULL,
                    contact_number TEXT NOT NULL,
                    whatsapp_number TEXT NOT NULL,
                    district TEXT NOT NULL,
                    locality TEXT,
                    notes TEXT,
                    status TEXT NOT NULL DEFAULT 'New',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS push_subscriptions (
                    id TEXT PRIMARY KEY,
                    endpoint TEXT UNIQUE NOT NULL,
                    p256dh TEXT NOT NULL,
                    auth TEXT NOT NULL,
                    user_agent TEXT,
                    admin_phone TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL
                )
                """
            )

            # Safe idempotent migration for existing SQLite databases
            cols = {
                r["name"]
                for r in conn.execute("PRAGMA table_info(push_subscriptions)").fetchall()
            }
            if "admin_phone" not in cols:
                conn.execute(
                    "ALTER TABLE push_subscriptions ADD COLUMN admin_phone TEXT NOT NULL DEFAULT ''"
                )

            count_row = conn.execute(
                "SELECT COUNT(*) AS cnt FROM inquiries"
            ).fetchone()
            if count_row and count_row["cnt"] == 0:
                for item in SEED_INQUIRIES:
                    conn.execute(
                        """
                        INSERT INTO inquiries (
                            id, reference_code, name, loan_amount, property_confirmed,
                            property_value, business_type, contact_number, whatsapp_number,
                            district, locality, notes, status, created_at, updated_at
                        ) VALUES (
                            :id, :reference_code, :name, :loan_amount, :property_confirmed,
                            :property_value, :business_type, :contact_number, :whatsapp_number,
                            :district, :locality, :notes, :status, :created_at, :updated_at
                        )
                        """,
                        item,
                    )
            conn.commit()
            _initialized_db_path = target
        finally:
            conn.close()


@contextmanager
def get_connection() -> Iterator[sqlite3.Connection]:
    if _initialized_db_path != str(settings.DATABASE_PATH):
        init_db()
    conn = _open_raw_connection()
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def _row_to_inquiry(row: sqlite3.Row) -> InquiryOut:
    return InquiryOut(
        id=row["id"],
        reference_code=row["reference_code"],
        name=row["name"],
        loan_amount=row["loan_amount"],
        property_confirmed=bool(row["property_confirmed"]),
        property_value=row["property_value"],
        business_type=row["business_type"],
        contact_number=row["contact_number"],
        whatsapp_number=row["whatsapp_number"],
        district=row["district"],
        locality=row["locality"],
        notes=row["notes"],
        status=row["status"],
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )


def create_inquiry(payload: InquiryCreate) -> InquiryOut:
    now = datetime.now(timezone.utc).isoformat()
    lead_id = f"lead-{uuid.uuid4().hex[:12]}"
    with get_connection() as conn:
        count_row = conn.execute("SELECT COUNT(*) AS cnt FROM inquiries").fetchone()
        seq = (count_row["cnt"] if count_row else 0) + 4015
        reference_code = f"CFC-TN-{seq}"
        conn.execute(
            """
            INSERT INTO inquiries (
                id, reference_code, name, loan_amount, property_confirmed,
                property_value, business_type, contact_number, whatsapp_number,
                district, locality, notes, status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                lead_id,
                reference_code,
                payload.name,
                payload.loan_amount,
                1 if payload.property_confirmed else 0,
                payload.property_value,
                payload.business_type,
                payload.contact_number,
                payload.whatsapp_number,
                payload.district,
                payload.locality,
                payload.notes,
                "New",
                now,
                now,
            ),
        )
        row = conn.execute(
            "SELECT * FROM inquiries WHERE id = ?", (lead_id,)
        ).fetchone()
        assert row is not None
        return _row_to_inquiry(row)


def list_inquiries() -> list[InquiryOut]:
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM inquiries ORDER BY datetime(created_at) DESC, rowid DESC"
        ).fetchall()
        return [_row_to_inquiry(row) for row in rows]


def update_inquiry_status(lead_id: str, status: LeadStatus) -> Optional[InquiryOut]:
    now = datetime.now(timezone.utc).isoformat()
    with get_connection() as conn:
        cursor = conn.execute(
            "UPDATE inquiries SET status = ?, updated_at = ? WHERE id = ?",
            (status, now, lead_id),
        )
        if cursor.rowcount == 0:
            return None
        row = conn.execute(
            "SELECT * FROM inquiries WHERE id = ?", (lead_id,)
        ).fetchone()
        return _row_to_inquiry(row) if row else None


def normalize_admin_phone(phone: Optional[str]) -> str:
    digits = "".join(ch for ch in (phone or settings.ADMIN_WHATSAPP_NUMBER) if ch.isdigit())
    if len(digits) == 10:
        return f"91{digits}"
    return digits or settings.ADMIN_WHATSAPP_NUMBER


def upsert_push_subscription(
    endpoint: str,
    p256dh: str,
    auth: str,
    user_agent: Optional[str],
    admin_phone: Optional[str] = None,
) -> str:
    now = datetime.now(timezone.utc).isoformat()
    sub_id = f"sub-{uuid.uuid4().hex[:12]}"
    normalized_phone = normalize_admin_phone(admin_phone)
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO push_subscriptions (
                id, endpoint, p256dh, auth, user_agent, admin_phone, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(endpoint) DO UPDATE SET
                p256dh = excluded.p256dh,
                auth = excluded.auth,
                user_agent = excluded.user_agent,
                admin_phone = excluded.admin_phone
            """,
            (sub_id, endpoint, p256dh, auth, user_agent, normalized_phone, now),
        )
    return normalized_phone


def list_push_subscriptions(admin_phone: Optional[str] = None) -> list[dict]:
    with get_connection() as conn:
        if admin_phone:
            normalized = normalize_admin_phone(admin_phone)
            short_10 = normalized[-10:] if len(normalized) >= 10 else normalized
            rows = conn.execute(
                """
                SELECT * FROM push_subscriptions
                WHERE admin_phone IN (?, ?, '')
                """,
                (normalized, short_10),
            ).fetchall()
        else:
            rows = conn.execute("SELECT * FROM push_subscriptions").fetchall()
        return [
            {
                "id": row["id"],
                "endpoint": row["endpoint"],
                "admin_phone": row["admin_phone"],
                "keys": {"p256dh": row["p256dh"], "auth": row["auth"]},
            }
            for row in rows
        ]


def delete_push_subscription(endpoint: str) -> None:
    with get_connection() as conn:
        conn.execute("DELETE FROM push_subscriptions WHERE endpoint = ?", (endpoint,))
