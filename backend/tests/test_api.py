import os
import tempfile

_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"
os.environ["UPLOAD_DIR"] = f"{_tmp}/uploads"
os.environ["ADMIN_EMAIL"] = "admin@test.com"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

import seed  # noqa: E402
from app.main import app  # noqa: E402

PNG = b"\x89PNG\r\n\x1a\n" + b"\0" * 32


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        seed.main()
        yield c


def auth(c, email, pw):
    r = c.post("/api/v1/auth/login", json={"email": email, "password": pw})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_templates_filter(client):
    r = client.get("/api/v1/templates", params={"category": "birthday"})
    items = r.json()
    assert r.status_code == 200 and items and all(t["category"] == "birthday" for t in items)


def test_public_card_and_404(client):
    assert client.get("/api/v1/public/cards/minh-anh-va-linh-2026").status_code == 200
    assert client.get("/api/v1/public/cards/nope").status_code == 404


def test_guestbook_flow_and_hide(client):
    slug = "minh-anh-va-linh-2026"
    r = client.post(f"/api/v1/public/cards/{slug}/guestbook", json={"guest_name": "A", "message": "hi", "rsvp": "attending"})
    assert r.status_code == 201
    assert client.post(f"/api/v1/public/cards/{slug}/guestbook", json={"guest_name": "", "message": "x"}).status_code == 422
    h = auth(client, "demo@example.com", "Demo@12345")
    card = next(c for c in client.get("/api/v1/cards/mine", headers=h).json() if c["slug"] == slug)
    client.patch(f"/api/v1/cards/{card['id']}/guestbook/{r.json()['id']}", json={"is_hidden": True}, headers=h)
    names = [e["guest_name"] for e in client.get(f"/api/v1/public/cards/{slug}/guestbook").json()]
    assert "A" not in names


def test_auth_required_and_admin_forbidden(client):
    assert client.get("/api/v1/cards/mine").status_code == 401
    h = auth(client, "demo@example.com", "Demo@12345")
    assert client.get("/api/v1/admin/stats", headers=h).status_code == 403
    ha = auth(client, "admin@test.com", "Admin@12345")
    assert client.get("/api/v1/admin/stats", headers=ha).status_code == 200


def test_payment_activates_card(client):
    h = auth(client, "demo@example.com", "Demo@12345")
    ha = auth(client, "admin@test.com", "Admin@12345")
    tpl = client.get("/api/v1/templates").json()[0]
    card = client.post("/api/v1/cards", json={"template_id": tpl["id"], "title": "Đám cưới Nam & Mai"}, headers=h).json()
    assert card["slug"] == "dam-cuoi-nam-mai" and card["status"] == "trial"
    pay = client.post(f"/api/v1/cards/{card['id']}/payments", headers=h).json()
    assert pay["qr_url"].startswith("https://img.vietqr.io/")
    pid = pay["payment"]["id"]
    assert client.post(f"/api/v1/payments/{pid}/submit", headers=h).json()["status"] == "submitted"
    assert client.post(f"/api/v1/admin/payments/{pid}/confirm", headers=ha).json()["status"] == "confirmed"
    assert client.get(f"/api/v1/cards/{card['id']}", headers=h).json()["status"] == "active"


def test_upload_validates_type(client):
    h = auth(client, "demo@example.com", "Demo@12345")
    ok = client.post("/api/v1/uploads", files={"file": ("a.png", PNG, "image/png")}, headers=h)
    assert ok.status_code == 201 and ok.json()["url"].startswith("/uploads/")
    bad = client.post("/api/v1/uploads", files={"file": ("a.png", b"not an image", "image/png")}, headers=h)
    assert bad.status_code == 400


def test_template_delete_in_use_conflict(client):
    ha = auth(client, "admin@test.com", "Admin@12345")
    tpl_id = client.get("/api/v1/public/cards/minh-anh-va-linh-2026").json()["template"]["id"]
    assert client.delete(f"/api/v1/admin/templates/{tpl_id}", headers=ha).status_code == 409
