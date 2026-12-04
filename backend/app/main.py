import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from .auth import create_admin_token, require_admin, verify_admin_password
from .config import settings
from .database import (
    create_inquiry,
    init_db,
    list_inquiries,
    update_inquiry_status,
    upsert_push_subscription,
)
from .notifications import send_web_push_to_admins, send_whatsapp_admin_alert
from .schemas import (
    AdminLoginRequest,
    AdminLoginResponse,
    InquiryCreate,
    InquiryOut,
    InquiryPublicReceipt,
    InquiryStatusUpdate,
    PushSubscriptionIn,
)
from .vapid_helper import (
    get_vapid_health_summary,
    get_vapid_keys,
    get_vapid_keys_with_source,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    get_vapid_keys()
    yield


app = FastAPI(
    title="Chola Finance Capital API",
    version="1.0.0",
    description="Backend API for Tamil Nadu property-backed loan inquiries, WhatsApp alerts, and Web Push admin notifications.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "chola-finance-capital-api"}


@app.post(
    "/api/inquiries",
    response_model=InquiryPublicReceipt,
    status_code=status.HTTP_201_CREATED,
)
async def submit_inquiry(payload: InquiryCreate) -> InquiryPublicReceipt:
    created = create_inquiry(payload)

    # Dispatch WhatsApp alert to +91 9344896035 and browser Web Push to subscribed admin devices
    await send_whatsapp_admin_alert(created.reference_code)
    await send_web_push_to_admins(
        title="Chola Finance Capital",
        body="New Enquiry received. Tap to open Admin Panel.",
    )

    return InquiryPublicReceipt(
        id=created.id,
        reference_code=created.reference_code,
        status=created.status,
        created_at=created.created_at,
        message="Thank you! Your inquiry has been submitted. Our team will review your details and call you shortly.",
    )


@app.post("/api/admin/login", response_model=AdminLoginResponse)
async def admin_login(payload: AdminLoginRequest) -> AdminLoginResponse:
    if not verify_admin_password(payload.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect admin password.",
        )
    token, expires_in = create_admin_token()
    return AdminLoginResponse(access_token=token, expires_in=expires_in)


@app.get("/api/admin/inquiries", response_model=list[InquiryOut])
async def get_admin_inquiries(_: dict = Depends(require_admin)) -> list[InquiryOut]:
    return list_inquiries()


@app.patch("/api/admin/inquiries/{inquiry_id}", response_model=InquiryOut)
async def patch_inquiry_status(
    inquiry_id: str,
    payload: InquiryStatusUpdate,
    _: dict = Depends(require_admin),
) -> InquiryOut:
    updated = update_inquiry_status(inquiry_id, payload.status)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inquiry not found.",
        )
    return updated


@app.get("/api/push/health")
async def get_push_health() -> dict:
    return get_vapid_health_summary()


@app.get("/api/push/vapid-public-key")
async def get_push_public_key(_: dict = Depends(require_admin)) -> dict[str, str]:
    public_key, _, _, source = get_vapid_keys_with_source()
    return {"public_key": public_key, "source": source}


@app.post("/api/push/subscribe", status_code=status.HTTP_201_CREATED)
async def subscribe_admin_push(
    payload: PushSubscriptionIn,
    _: dict = Depends(require_admin),
) -> dict[str, str]:
    mapped_phone = upsert_push_subscription(
        endpoint=payload.endpoint,
        p256dh=payload.keys.p256dh,
        auth=payload.keys.auth,
        user_agent=payload.user_agent,
        admin_phone=payload.admin_phone,
    )
    return {"status": "subscribed", "admin_phone": mapped_phone}


@app.post("/api/push/test")
async def trigger_test_push(_: dict = Depends(require_admin)) -> dict:
    return await send_web_push_to_admins(
        title="Chola Finance Capital",
        body="Test alert: Mobile push notifications are active. Tap to open Admin Panel.",
    )
