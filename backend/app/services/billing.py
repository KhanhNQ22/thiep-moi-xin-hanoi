"""Card lifecycle (trial/active/expired) and VietQR payment helpers."""
import secrets
from datetime import datetime, timedelta, timezone
from urllib.parse import quote

from app.core.config import get_settings
from app.models import Card


def _aware(dt: datetime | None) -> datetime | None:
    if dt is not None and dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt


def new_trial_expiry() -> datetime:
    return datetime.now(timezone.utc) + timedelta(days=get_settings().trial_days)


def effective_status(card: Card) -> str:
    if card.status == "active":
        return "active"
    exp = _aware(card.trial_expires_at)
    if exp is not None and exp > datetime.now(timezone.utc):
        return "trial"
    return "expired"


def is_publicly_visible(card: Card) -> bool:
    return card.is_public and effective_status(card) in ("trial", "active")


def make_transfer_code() -> str:
    return "TMX" + secrets.token_hex(3).upper()


def vietqr_url(amount: int, content: str) -> str:
    s = get_settings()
    return (
        f"https://img.vietqr.io/image/{s.bank_bin}-{s.bank_account_no}-compact2.png"
        f"?amount={amount}&addInfo={quote(content)}&accountName={quote(s.bank_account_name)}"
    )
