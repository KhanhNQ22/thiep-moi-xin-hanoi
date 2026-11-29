from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Card, GuestbookEntry, Template
from app.schemas import GuestbookIn, GuestbookOut, PublicCardOut, TemplateOut
from app.services.billing import is_publicly_visible

router = APIRouter(tags=["public"])


@router.get("/templates", response_model=list[TemplateOut])
def list_templates(
    category: str | None = None,
    q: str | None = Query(default=None, max_length=80),
    db: Session = Depends(get_db),
):
    stmt = select(Template).where(Template.is_active.is_(True))
    if category:
        stmt = stmt.where(Template.category == category)
    if q:
        stmt = stmt.where(Template.name.ilike(f"%{q}%"))
    return db.scalars(stmt.order_by(Template.sort_order, Template.id)).all()


@router.get("/templates/{slug}", response_model=TemplateOut)
def get_template(slug: str, db: Session = Depends(get_db)):
    t = db.scalar(select(Template).where(Template.slug == slug, Template.is_active.is_(True)))
    if not t:
        raise HTTPException(404, "Template not found")
    return t


def _visible_card(db: Session, slug: str) -> Card:
    card = db.scalar(select(Card).where(Card.slug == slug))
    if not card or not is_publicly_visible(card):
        raise HTTPException(404, "Card not found")
    return card


@router.get("/public/cards/{slug}", response_model=PublicCardOut)
def public_card(slug: str, db: Session = Depends(get_db)):
    card = _visible_card(db, slug)
    card.view_count += 1
    db.commit()
    return PublicCardOut(
        slug=card.slug,
        title=card.title,
        content=card.content,
        palette=card.palette,
        font=card.font,
        template=TemplateOut.model_validate(card.template),
    )


@router.get("/public/cards/{slug}/guestbook", response_model=list[GuestbookOut])
def public_guestbook(slug: str, db: Session = Depends(get_db)):
    card = _visible_card(db, slug)
    stmt = (
        select(GuestbookEntry)
        .where(GuestbookEntry.card_id == card.id, GuestbookEntry.is_hidden.is_(False))
        .order_by(GuestbookEntry.created_at.desc())
        .limit(200)
    )
    return db.scalars(stmt).all()


@router.post("/public/cards/{slug}/guestbook", response_model=GuestbookOut, status_code=201)
def post_guestbook(slug: str, body: GuestbookIn, db: Session = Depends(get_db)):
    card = _visible_card(db, slug)
    entry = GuestbookEntry(card_id=card.id, **body.model_dump())
    db.add(entry)
    db.commit()
    return entry
