# Architecture – thiep_moi_xin_hanoi

Online invitation-card platform (wedding, birthday, event, anniversary).
Monorepo: `backend/` (FastAPI) + `frontend/` (Next.js App Router).

## Folder layout

```
thiep_moi_xin_hanoi/
├── backend/
│   ├── app/
│   │   ├── api/v1/         # routers: auth, templates, cards, guestbook, uploads, payments, admin
│   │   ├── core/           # config, database, security (JWT, hashing), deps
│   │   ├── models/         # SQLAlchemy 2.0 models
│   │   ├── schemas/        # Pydantic v2 schemas
│   │   ├── services/       # storage (S3/local), firebase, payments (VietQR), slug
│   │   └── main.py
│   ├── alembic/            # migrations
│   ├── tests/
│   ├── seed.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   └── src/{app,components,lib,types,i18n}
├── docs/ARCHITECTURE.md
├── docker-compose.yml
└── README.md
```

## ERD

```
users 1──* cards *──1 templates
cards 1──* guestbook_entries
cards 1──* payments *──1 users
```

| Table | Key columns |
|---|---|
| users | id, email (uniq), password_hash (null if Firebase), full_name, role (user/admin), firebase_uid, is_active, created_at |
| templates | id, slug (uniq), name, category (wedding/birthday/event/anniversary/invitation), style_tags[], badge (hot/new), layout (enum of React layouts), config JSON (palette, fonts, bg), highlights[], description, preview_image, is_active, sort_order |
| cards | id, owner_id→users, template_id→templates, slug (uniq), title, content JSON (names, message, datetime, venue, maps_url, images[]), palette, font, status (trial/active/expired), is_public, trial_expires_at, activated_at, view_count, created_at |
| guestbook_entries | id, card_id, guest_name, message, rsvp (attending/busy/maybe), is_hidden, created_at |
| payments | id, card_id, user_id, amount, transfer_code (uniq), status (pending/submitted/confirmed/rejected), created_at, confirmed_at |

Card visibility rule: a card is public iff `is_public` and (`status=active` or (`status=trial` and `trial_expires_at > now`)).
Expired trials are hidden until a payment is confirmed (status becomes `active`).

## REST API (`/api/v1`)

| Group | Endpoints |
|---|---|
| Auth | POST `/auth/register`, POST `/auth/login`, POST `/auth/firebase`, GET `/auth/me` |
| Templates (public) | GET `/templates?category=&q=`, GET `/templates/{slug}` |
| Cards (owner) | POST `/cards`, GET `/cards/mine`, GET/PATCH/DELETE `/cards/{id}` |
| Cards (public) | GET `/public/cards/{slug}` (404 if hidden/expired) |
| Guestbook | POST `/public/cards/{slug}/guestbook`, GET same (public list), GET `/cards/{id}/guestbook` (owner), PATCH/DELETE `/cards/{id}/guestbook/{eid}` |
| Uploads | POST `/uploads` (auth, image only, size-limited) |
| Payments | POST `/cards/{id}/payments` (returns VietQR URL + code), POST `/payments/{id}/submit`, GET `/payments/mine` |
| Admin (role=admin) | GET `/admin/stats`; CRUD `/admin/templates`; GET/PATCH/DELETE `/admin/cards`; GET/PATCH/DELETE `/admin/guestbook`; GET `/admin/payments`, POST `/admin/payments/{id}/confirm|reject`; GET `/admin/users` |

Errors follow `{ "detail": ... }` with 400/401/403/404/409/422/500.

## Data flow

Browser → Next.js (SSR for `/c/[slug]` with `generateMetadata`) → FastAPI → PostgreSQL.
Uploads → FastAPI → S3 (boto3) or `/uploads` local fallback.
Payment: user creates payment → backend builds VietQR image URL from `.env` bank info → user pays and clicks "paid" → admin confirms → card becomes `active`.
