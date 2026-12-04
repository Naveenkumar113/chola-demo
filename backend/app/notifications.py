import asyncio
import json
import logging
from typing import Any

import httpx
from pywebpush import WebPushException, webpush

from .config import settings
from .database import delete_push_subscription, list_push_subscriptions
from .schemas import InquiryOut
from .vapid_helper import get_vapid_keys

logger = logging.getLogger("chola.notifications")


def format_lakhs_currency(lakhs: int) -> str:
    if lakhs < 100:
        unit = "Lakh" if lakhs == 1 else "Lakhs"
        return f"₹{lakhs} {unit}"
    crores = lakhs / 100
    if crores.is_integer():
        val = str(int(crores))
    else:
        val = f"{crores:.2f}".rstrip("0").rstrip(".")
    unit = "Crore" if val == "1" else "Crores"
    return f"₹{val} {unit}"


def format_indian_mobile(digits: str) -> str:
    clean = "".join(ch for ch in digits if ch.isdigit())[-10:]
    if len(clean) == 10:
        return f"+91 {clean[:5]} {clean[5:]}"
    return digits


def format_whatsapp_inquiry_message(inquiry: InquiryOut) -> str:
    """
    Formats a clean, readable summary of the submitted loan enquiry for the admin
    WhatsApp alert (+91 9344896035), without any /admin link or footer.
    """
    property_status = (
        "Confirmed (Against Property)"
        if inquiry.property_confirmed
        else "Unconfirmed"
    )
    location_text = (
        f"{inquiry.district}, Tamil Nadu ({inquiry.locality})"
        if inquiry.locality
        else f"{inquiry.district}, Tamil Nadu"
    )
    lines = [
        "Chola Finance Capital — New Loan Enquiry",
        f"Reference ID: {inquiry.reference_code}",
        f"Customer Name: {inquiry.name}",
        f"Loan Amount Required: {format_lakhs_currency(inquiry.loan_amount)}",
        f"Property-Backed Status: {property_status}",
        f"Estimated Property Value: {format_lakhs_currency(inquiry.property_value)}",
        f"Business Type: {inquiry.business_type}",
        f"District / Location: {location_text}",
        f"Contact Number: {format_indian_mobile(inquiry.contact_number)}",
        f"WhatsApp Number: {format_indian_mobile(inquiry.whatsapp_number)}",
    ]
    if inquiry.notes:
        lines.append(f"Notes: {inquiry.notes}")
    return "\n".join(lines)


async def send_whatsapp_admin_alert(inquiry: InquiryOut) -> dict[str, Any]:
    """
    Sends an automated WhatsApp message to ADMIN_WHATSAPP_NUMBER (919344896035)
    via Meta WhatsApp Cloud API containing a clean summary of the enquiry details
    (without any /admin link or footer).
    Falls back to a structured console / webhook log if Meta credentials are unset.
    """
    alert_text = format_whatsapp_inquiry_message(inquiry)
    recipient = settings.ADMIN_WHATSAPP_NUMBER

    if settings.WHATSAPP_API_TOKEN and settings.WHATSAPP_PHONE_NUMBER_ID:
        url = (
            f"https://graph.facebook.com/v21.0/"
            f"{settings.WHATSAPP_PHONE_NUMBER_ID}/messages"
        )
        headers = {
            "Authorization": f"Bearer {settings.WHATSAPP_API_TOKEN}",
            "Content-Type": "application/json",
        }
        body = {
            "messaging_product": "whatsapp",
            "to": recipient,
            "type": "text",
            "text": {"preview_url": False, "body": alert_text},
        }
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(url, headers=headers, json=body)
            if 200 <= response.status_code < 300:
                logger.info(
                    "WhatsApp Cloud API alert delivered for %s to %s",
                    inquiry.reference_code,
                    recipient,
                )
                return {"channel": "meta_cloud_api", "delivered": True}

            logger.error(
                "WhatsApp Cloud API returned %s: %s",
                response.status_code,
                response.text,
            )
            return {
                "channel": "meta_cloud_api",
                "delivered": False,
                "status_code": response.status_code,
            }
        except Exception as exc:
            logger.exception("WhatsApp Cloud API request failed: %s", exc)
            return {"channel": "meta_cloud_api", "delivered": False, "error": str(exc)}

    # Fallback logger (and optional webhook) for local testing before Meta keys are added
    logger.warning(
        "[WHATSAPP FALLBACK LOG] To: +%s | Ref: %s\n%s",
        recipient,
        inquiry.reference_code,
        alert_text,
    )
    if settings.WHATSAPP_WEBHOOK_FALLBACK_URL:
        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                await client.post(
                    settings.WHATSAPP_WEBHOOK_FALLBACK_URL,
                    json={
                        "to": recipient,
                        "reference_code": inquiry.reference_code,
                        "message": alert_text,
                    },
                )
        except Exception as exc:
            logger.warning("Fallback webhook failed: %s", exc)

    return {"channel": "console_fallback", "delivered": True}


def _send_single_web_push(
    subscription: dict, payload_json: str, private_key: str, subject: str
) -> tuple[bool, bool]:
    """
    Synchronous helper run inside a worker thread.
    Returns (success, should_delete_subscription).
    """
    try:
        webpush(
            subscription_info={
                "endpoint": subscription["endpoint"],
                "keys": subscription["keys"],
            },
            data=payload_json,
            vapid_private_key=private_key,
            vapid_claims={"sub": subject},
            ttl=3600,
        )
        return True, False
    except WebPushException as exc:
        status_code = exc.response.status_code if exc.response is not None else None
        if status_code in (404, 410):
            return False, True
        logger.warning("Web Push failed (%s): %s", status_code, exc)
        return False, False
    except Exception as exc:
        logger.warning("Unexpected Web Push error: %s", exc)
        return False, False


async def send_web_push_to_admins(
    title: str = "Chola Finance Capital",
    body: str = "New Enquiry received. Tap to open Admin Panel.",
) -> dict[str, Any]:
    """
    Dispatches cross-device Web Push notifications to Chrome subscriptions
    mapped to ADMIN_WHATSAPP_NUMBER (e.g., 919344896035).
    Safe fallback: logs cleanly and returns without raising if admin has not
    subscribed yet or if individual push endpoints fail.
    """
    subscriptions = list_push_subscriptions(admin_phone=settings.ADMIN_WHATSAPP_NUMBER)
    if not subscriptions:
        logger.info(
            "No Chrome push subscription registered yet for admin +%s; inquiry saved safely.",
            settings.ADMIN_WHATSAPP_NUMBER,
        )
        return {
            "sent": 0,
            "failed": 0,
            "total": 0,
            "status": "no_admin_subscription",
        }

    public_key, private_key, subject = get_vapid_keys()
    if not public_key or not private_key or not subject:
        logger.error("Cannot send Web Push: VAPID keys or subject missing.")
        return {
            "sent": 0,
            "failed": len(subscriptions),
            "total": len(subscriptions),
            "status": "vapid_not_configured",
        }

    admin_url = settings.admin_panel_url
    payload_json = json.dumps(
        {
            "title": title,
            "body": body,
            "url": admin_url,
            "data": {"url": admin_url, "admin_phone": settings.ADMIN_WHATSAPP_NUMBER},
        }
    )

    sent = 0
    failed = 0
    for sub in subscriptions:
        ok, should_delete = await asyncio.to_thread(
            _send_single_web_push, sub, payload_json, private_key, subject
        )
        if ok:
            sent += 1
        else:
            failed += 1
            if should_delete:
                delete_push_subscription(sub["endpoint"])

    status = "delivered" if sent > 0 else "delivery_failed"
    return {
        "sent": sent,
        "failed": failed,
        "total": len(subscriptions),
        "status": status,
    }
