from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models import Card, GuestbookEntry, Payment, Template, User
from app.schemas import (
    CardCreate,
    CardOut,
    CardUpdate,
    GuestbookModerate,
    GuestbookOut,
    PaymentInstructions,
    PaymentOut,
)
from app.services.billing import effective_status, make_transfer_code, new_trial_expiry, vietqr_url
from app.services.slug import unique_slug
from app.services.storage import save_image

router = APIRouter(tags=["cards"])


def _own_card(db: Session, card_id: int, user: User) -> Card:
    card = db.get(Card, card_id)
    if card is None:
        raise HTTPException(404, "Card not found")
    if card.owner_id != user.id and user.role != "admin":
        raise HTTPException(403, "Not your card")
    return card


def _out(card: Card) -> Card:
    card.status = effective_status(card)  # reflect expiry in response
    return card


@router.post("/cards", response_model=CardOut, status_code=201)
def create_card(body: CardCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    tpl = db.get(Template, body.template_id)
    if tpl is None or not tpl.is_active:
        raise HTTPException(400, "Template not available")
    card = Card(
        owner_id=user.id,
        template_id=tpl.id,
        slug=unique_slug(db, Card, body.slug or body.title),
        title=body.title,
        content=body.content.model_dump(mode="json"),
        palette=body.palette,
        font=body.font,
        status="trial",
        trial_expires_at=new_trial_expiry(),
    )
    db.add(card)
    db.commit()
    return _out(card)


@router.get("/cards/mine", response_model=list[CardOut])
def my_cards(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    cards = db.scalars(select(Card).where(Card.owner_id == user.id).order_by(Card.created_at.desc())).all()
    return [_out(c) for c in cards]


@router.get("/cards/{card_id}", response_model=CardOut)
def get_card(card_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _out(_own_card(db, card_id, user))


@router.patch("/cards/{card_id}", response_model=CardOut)
def update_card(
    card_id: int, body: CardUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    card = _own_card(db, card_id, user)
    data = body.model_dump(exclude_unset=True)
    if "template_id" in data:
        tpl = db.get(Template, data["template_id"])
        if tpl is None or not tpl.is_active:
            raise HTTPException(400, "Template not available")
    if body.content is not None:
        data["content"] = body.content.model_dump(mode="json")
    for k, v in data.items():
        setattr(card, k, v)
    db.commit()
    return _out(card)


@router.delete("/cards/{card_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_card(card_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(_own_card(db, card_id, user))
    db.commit()


# ---- guestbook management for owners ----
@router.get("/cards/{card_id}/guestbook", response_model=list[GuestbookOut])
def owner_guestbook(card_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    _own_card(db, card_id, user)
    stmt = select(GuestbookEntry).where(GuestbookEntry.card_id == card_id).order_by(GuestbookEntry.created_at.desc())
    return db.scalars(stmt).all()


@router.patch("/cards/{card_id}/guestbook/{entry_id}", response_model=GuestbookOut)
def owner_moderate(
    card_id: int,
    entry_id: int,
    body: GuestbookModerate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    _own_card(db, card_id, user)
    entry = db.get(GuestbookEntry, entry_id)
    if entry is None or entry.card_id != card_id:
        raise HTTPException(404, "Entry not found")
    entry.is_hidden = body.is_hidden
    db.commit()
    return entry


@router.delete("/cards/{card_id}/guestbook/{entry_id}", status_code=204)
def owner_delete_entry(
    card_id: int, entry_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    _own_card(db, card_id, user)
    entry = db.get(GuestbookEntry, entry_id)
    if entry is None or entry.card_id != card_id:
        raise HTTPException(404, "Entry not found")
    db.delete(entry)
    db.commit()


# ---- payments ----
@router.post("/cards/{card_id}/payments", response_model=PaymentInstructions, status_code=201)
def create_payment(card_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    card = _own_card(db, card_id, user)
    if card.status == "active":
        raise HTTPException(400, "Card is already active")
    s = get_settings()
    existing = db.scalar(
        select(Payment).where(Payment.card_id == card.id, Payment.status.in_(["pending", "submitted"]))
    )
    payment = existing or Payment(
        card_id=card.id, user_id=user.id, amount=s.card_price_vnd, transfer_code=make_transfer_code()
    )
    if existing is None:
        db.add(payment)
        db.commit()
    return PaymentInstructions(
        payment=PaymentOut.model_validate(payment),
        qr_url=vietqr_url(payment.amount, payment.transfer_code),
        bank_account_no=s.bank_account_no,
        bank_account_name=s.bank_account_name,
        bank_bin=s.bank_bin,
        transfer_content=payment.transfer_code,
    )


@router.get("/payments/mine", response_model=list[PaymentOut])
def my_payments(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(Payment).where(Payment.user_id == user.id).order_by(Payment.created_at.desc())).all()


@router.post("/payments/{payment_id}/submit", response_model=PaymentOut)
def submit_payment(payment_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    p = db.get(Payment, payment_id)
    if p is None or p.user_id != user.id:
        raise HTTPException(404, "Payment not found")
    if p.status != "pending":
        raise HTTPException(400, f"Payment is already {p.status}")
    p.status = "submitted"
    db.commit()
    return p


# ---- uploads ----
@router.post("/uploads", status_code=201)
async def upload_image(file: UploadFile, user: User = Depends(get_current_user)):
    limit = get_settings().max_upload_mb * 1024 * 1024
    data = await file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(413, f"File larger than {get_settings().max_upload_mb} MB")
    try:
        url = save_image(data)
    except ValueError as e:
        raise HTTPException(400, str(e))
    return {"url": url}


def activate_card(card: Card) -> None:
    card.status = "active"
    card.activated_at = datetime.now(timezone.utc)
