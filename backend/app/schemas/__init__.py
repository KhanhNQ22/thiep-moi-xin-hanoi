from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl

Category = Literal["wedding", "birthday", "event", "anniversary", "invitation"]
Rsvp = Literal["attending", "busy", "maybe"]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- auth ----------
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(default="", max_length=120)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class FirebaseIn(BaseModel):
    id_token: str


class UserOut(ORM):
    id: int
    email: str
    full_name: str
    role: str
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- templates ----------
class TemplateBase(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    category: Category
    style_tags: list[str] = Field(default_factory=list, max_length=8)
    badge: Literal["hot", "new"] | None = None
    layout: Literal["classic", "minimal", "traditional", "floral", "party", "modern", "luxury", "polaroid"] = "classic"
    config: dict = Field(default_factory=dict)
    highlights: list[str] = Field(default_factory=list, max_length=12)
    description: str = Field(default="", max_length=4000)
    preview_image: str = Field(default="", max_length=500)
    is_active: bool = True
    sort_order: int = 0


class TemplateCreate(TemplateBase):
    slug: str | None = Field(default=None, max_length=120)


class TemplateUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    category: Category | None = None
    style_tags: list[str] | None = None
    badge: Literal["hot", "new"] | None = None
    layout: Literal["classic", "minimal", "traditional", "floral", "party", "modern", "luxury", "polaroid"] | None = None
    config: dict | None = None
    highlights: list[str] | None = None
    description: str | None = None
    preview_image: str | None = None
    is_active: bool | None = None
    sort_order: int | None = None


class TemplateOut(ORM, TemplateBase):
    id: int
    slug: str


# ---------- cards ----------
class Person(BaseModel):
    name: str = Field(default="", max_length=80)
    role: str = Field(default="", max_length=40)  # e.g. "Trưởng nam", "Út nữ"
    father: str = Field(default="", max_length=80)
    mother: str = Field(default="", max_length=80)
    address: str = Field(default="", max_length=200)


class ScheduleItem(BaseModel):
    time: str = Field(max_length=10)
    label: str = Field(max_length=120)


class GiftAccount(BaseModel):
    owner_label: str = Field(default="", max_length=60)  # "Chú rể", "Cô dâu"
    bank_name: str = Field(default="", max_length=60)
    bank_bin: str = Field(default="", max_length=10, pattern=r"^\d*$")
    account_no: str = Field(default="", max_length=30, pattern=r"^\d*$")
    account_name: str = Field(default="", max_length=80)


class CardContent(BaseModel):
    host_names: str = Field(default="", max_length=160)  # e.g. "Minh Anh & Linh"
    subtitle: str = Field(default="", max_length=200)
    message: str = Field(default="", max_length=2000)
    event_datetime: datetime | None = None
    lunar_date: str = Field(default="", max_length=120)
    ceremony_datetime: datetime | None = None
    ceremony_place: str = Field(default="", max_length=200)
    venue: str = Field(default="", max_length=200)
    address: str = Field(default="", max_length=300)
    maps_url: HttpUrl | None = None
    cover_image: str = Field(default="", max_length=500)
    images: list[str] = Field(default_factory=list, max_length=12)
    host_a: Person = Field(default_factory=Person)
    host_b: Person = Field(default_factory=Person)
    schedule: list[ScheduleItem] = Field(default_factory=list, max_length=10)
    dress_code: str = Field(default="", max_length=200)
    gifts: list[GiftAccount] = Field(default_factory=list, max_length=2)
    closing: str = Field(default="", max_length=300)


class CardCreate(BaseModel):
    template_id: int
    title: str = Field(min_length=2, max_length=200)
    slug: str | None = Field(default=None, max_length=160)
    content: CardContent = Field(default_factory=CardContent)
    palette: dict = Field(default_factory=dict)
    font: str = Field(default="", max_length=60)


class CardUpdate(BaseModel):
    template_id: int | None = None
    title: str | None = Field(default=None, min_length=2, max_length=200)
    content: CardContent | None = None
    palette: dict | None = None
    font: str | None = Field(default=None, max_length=60)
    is_public: bool | None = None


class CardOut(ORM):
    id: int
    slug: str
    title: str
    template_id: int
    content: dict
    palette: dict
    font: str
    status: str
    is_public: bool
    trial_expires_at: datetime | None
    activated_at: datetime | None
    view_count: int
    created_at: datetime
    template: TemplateOut


class PublicCardOut(BaseModel):
    slug: str
    title: str
    content: dict
    palette: dict
    font: str
    template: TemplateOut


# ---------- guestbook ----------
class GuestbookIn(BaseModel):
    guest_name: str = Field(min_length=1, max_length=80)
    message: str = Field(min_length=1, max_length=1000)
    rsvp: Rsvp = "maybe"


class GuestbookOut(ORM):
    id: int
    guest_name: str
    message: str
    rsvp: str
    is_hidden: bool
    created_at: datetime


class GuestbookModerate(BaseModel):
    is_hidden: bool


# ---------- payments ----------
class PaymentOut(ORM):
    id: int
    card_id: int
    amount: int
    transfer_code: str
    status: str
    created_at: datetime
    confirmed_at: datetime | None


class PaymentInstructions(BaseModel):
    payment: PaymentOut
    qr_url: str
    bank_account_no: str
    bank_account_name: str
    bank_bin: str
    transfer_content: str


# ---------- admin ----------
class AdminStats(BaseModel):
    total_cards: int
    total_users: int
    total_entries: int
    active_templates: int
    rsvp_attending: int
    rsvp_busy: int
    rsvp_maybe: int
    attending_rate: float
    pending_payments: int
    revenue_vnd: int
