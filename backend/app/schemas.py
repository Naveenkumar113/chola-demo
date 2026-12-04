import re
from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator

LeadStatus = Literal["New", "Checked", "Contacted"]

MIN_LOAN_LAKHS = 50
MAX_LOAN_LAKHS = 15000


def _normalize_mobile(value: str) -> str:
    digits = re.sub(r"\D", "", value)
    if digits.startswith("91") and len(digits) > 10:
        digits = digits[2:]
    if not re.fullmatch(r"[6-9]\d{9}", digits):
        raise ValueError("Enter a valid 10-digit Indian mobile number.")
    return digits


class InquiryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    loan_amount: int = Field(..., ge=MIN_LOAN_LAKHS, le=MAX_LOAN_LAKHS)
    property_confirmed: bool
    property_value: int = Field(..., ge=100, le=500000)
    business_type: str = Field(..., min_length=2, max_length=160)
    contact_number: str = Field(..., min_length=10, max_length=16)
    whatsapp_number: str = Field(..., min_length=10, max_length=16)
    district: str = Field(..., min_length=2, max_length=80)
    locality: Optional[str] = Field(default=None, max_length=120)
    notes: Optional[str] = Field(default=None, max_length=500)

    @field_validator("property_confirmed")
    @classmethod
    def must_be_property_backed(cls, v: bool) -> bool:
        if not v:
            raise ValueError(
                "Financing is available strictly against immovable property in Tamil Nadu."
            )
        return v

    @field_validator("name", "business_type", "district")
    @classmethod
    def strip_required_text(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Field cannot be empty.")
        return cleaned

    @field_validator("contact_number", "whatsapp_number")
    @classmethod
    def validate_indian_mobile(cls, v: str) -> str:
        return _normalize_mobile(v)


class InquiryPublicReceipt(BaseModel):
    id: str
    reference_code: str
    status: LeadStatus
    created_at: str
    message: str


class InquiryOut(BaseModel):
    id: str
    reference_code: str
    name: str
    loan_amount: int
    property_confirmed: bool
    property_value: int
    business_type: str
    contact_number: str
    whatsapp_number: str
    district: str
    locality: Optional[str] = None
    notes: Optional[str] = None
    status: LeadStatus
    created_at: str
    updated_at: str


class InquiryStatusUpdate(BaseModel):
    status: LeadStatus


class AdminLoginRequest(BaseModel):
    password: str = Field(..., min_length=1)


class AdminLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


class PushSubscriptionKeys(BaseModel):
    p256dh: str = Field(..., min_length=8)
    auth: str = Field(..., min_length=4)


class PushSubscriptionIn(BaseModel):
    endpoint: str = Field(..., min_length=10)
    keys: PushSubscriptionKeys
    user_agent: Optional[str] = Field(default=None, max_length=300)
    admin_phone: Optional[str] = Field(default=None, max_length=20)
