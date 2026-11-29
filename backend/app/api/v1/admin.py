from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.api.v1.cards import activate_card
from app.core.database import get_db
from app.core.deps import require_admin
from app.models import Card, GuestbookEntry, Payment, Template, User
from app.schemas import (
    AdminStats,
    CardOut,
    GuestbookModerate,
    GuestbookOut,
    PaymentOut,
    TemplateCreate,
    TemplateOut,
    TemplateUpdate,
    UserOut,
)
from app.services.billing import effective_status
from app.services.slug import unique_slug

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/stats", response_model=AdminStats)
def stats(db: Session = Depends(get_db)):
    def count(model, *where):
        return db.scalar(select(func.count()).select_from(model).where(*where)) or 0

    rsvp = {
        r: count(GuestbookEntry, GuestbookEntry.rsvp == r) for r in ("attending", "busy", "maybe")
    }
    total_rsvp = sum(rsvp.values())
    revenue = db.scalar(select(func.coalesce(func.sum(Payment.amount), 0)).where(Payment.status == "confirmed"))
    return AdminStats(
        total_cards=count(Card),
        total_users=count(User),
        total_entries=total_rsvp,
        active_templates=count(Template, Template.is_active.is_(True)),
        rsvp_attending=rsvp["attending"],
        rsvp_busy=rsvp["busy"],
        rsvp_maybe=rsvp["maybe"],
        attending_rate=round(rsvp["attending"] / total_rsvp, 4) if total_rsvp else 0.0,
        pending_payments=count(Payment, Payment.status == "submitted"),
        revenue_vnd=int(revenue or 0),
    )


# ---- templates CRUD ----
@router.get("/templates", response_model=list[TemplateOut])
def list_templates(db: Session = Depends(get_db)):
    return db.scalars(select(Template).order_by(Template.sort_order, Template.id)).all()


@router.post("/templates", response_model=TemplateOut, status_code=201)
def create_template(body: TemplateCreate, db: Session = Depends(get_db)):
    data = body.model_dump(exclude={"slug"})
    t = Template(slug=unique_slug(db, Template, body.slug or body.name, 110), **data)
    db.add(t)
    db.commit()
    return t


@router.patch("/templates/{template_id}", response_model=TemplateOut)
def update_template(template_id: int, body: TemplateUpdate, db: Session = Depends(get_db)):
    t = db.get(Template, template_id)
    if t is None:
        raise HTTPException(404, "Template not found")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(t, k, v)
    db.commit()
    return t


@router.delete("/templates/{template_id}", status_code=204)
def delete_template(template_id: int, db: Session = Depends(get_db)):
    t = db.get(Template, template_id)
    if t is None:
        raise HTTPException(404, "Template not found")
    in_use = db.scalar(select(func.count()).select_from(Card).where(Card.template_id == t.id))
    if in_use:
        raise HTTPException(409, f"Template is used by {in_use} card(s); deactivate it instead")
    db.delete(t)
    db.commit()


# ---- cards ----
@router.get("/cards", response_model=list[CardOut])
def list_cards(q: str | None = Query(default=None, max_length=80), db: Session = Depends(get_db)):
    stmt = select(Card).order_by(Card.created_at.desc()).limit(200)
    if q:
        stmt = stmt.where(or_(Card.title.ilike(f"%{q}%"), Card.slug.ilike(f"%{q}%")))
    cards = db.scalars(stmt).all()
    for c in cards:
        c.status = effective_status(c)
    return cards


@router.patch("/cards/{card_id}/visibility", response_model=CardOut)
def set_visibility(card_id: int, is_public: bool, db: Session = Depends(get_db)):
    c = db.get(Card, card_id)
    if c is None:
        raise HTTPException(404, "Card not found")
    c.is_public = is_public
    db.commit()
    return c


@router.delete("/cards/{card_id}", status_code=204)
def delete_card(card_id: int, db: Session = Depends(get_db)):
    c = db.get(Card, card_id)
    if c is None:
        raise HTTPException(404, "Card not found")
    db.delete(c)
    db.commit()


# ---- guestbook moderation ----
@router.get("/guestbook", response_model=list[GuestbookOut])
def list_guestbook(card_id: int | None = None, db: Session = Depends(get_db)):
    stmt = select(GuestbookEntry).order_by(GuestbookEntry.created_at.desc()).limit(300)
    if card_id:
        stmt = stmt.where(GuestbookEntry.card_id == card_id)
    return db.scalars(stmt).all()


@router.patch("/guestbook/{entry_id}", response_model=GuestbookOut)
def moderate(entry_id: int, body: GuestbookModerate, db: Session = Depends(get_db)):
    e = db.get(GuestbookEntry, entry_id)
    if e is None:
        raise HTTPException(404, "Entry not found")
    e.is_hidden = body.is_hidden
    db.commit()
    return e


@router.delete("/guestbook/{entry_id}", status_code=204)
def delete_entry(entry_id: int, db: Session = Depends(get_db)):
    e = db.get(GuestbookEntry, entry_id)
    if e is None:
        raise HTTPException(404, "Entry not found")
    db.delete(e)
    db.commit()


# ---- payments ----
@router.get("/payments", response_model=list[PaymentOut])
def list_payments(status: str | None = None, db: Session = Depends(get_db)):
    stmt = select(Payment).order_by(Payment.created_at.desc()).limit(300)
    if status:
        stmt = stmt.where(Payment.status == status)
    return db.scalars(stmt).all()


@router.post("/payments/{payment_id}/confirm", response_model=PaymentOut)
def confirm_payment(payment_id: int, db: Session = Depends(get_db)):
    p = db.get(Payment, payment_id)
    if p is None:
        raise HTTPException(404, "Payment not found")
    if p.status == "confirmed":
        return p
    p.status = "confirmed"
    p.confirmed_at = datetime.now(timezone.utc)
    activate_card(p.card)
    db.commit()
    return p


@router.post("/payments/{payment_id}/reject", response_model=PaymentOut)
def reject_payment(payment_id: int, db: Session = Depends(get_db)):
    p = db.get(Payment, payment_id)
    if p is None:
        raise HTTPException(404, "Payment not found")
    if p.status == "confirmed":
        raise HTTPException(400, "Already confirmed")
    p.status = "rejected"
    db.commit()
    return p


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db)):
    return db.scalars(select(User).order_by(User.created_at.desc()).limit(300)).all()
