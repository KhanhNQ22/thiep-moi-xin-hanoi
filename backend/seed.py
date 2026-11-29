"""Idempotent seed: admin, demo user, templates, 3 cards, guestbook entries.

Usage:  python seed.py
"""
from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app import models
from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine
from app.core.security import hash_password, verify_password
from app.models import Card, GuestbookEntry, Template, User

IMG = "https://images.unsplash.com/"
TEMPLATES = [
    dict(slug="toi-gian-do-dam", name="Tối giản - Đỏ đậm", category="wedding", style_tags=["Tối giản", "Đỏ đậm"],
         badge="hot", layout="minimal", config={"palette": {"primary": "#7f1d1d", "bg": "#fdf6ee", "text": "#3b0d0d"}, "font": "Playfair Display"},
         highlights=["Phong cách tối giản sắc đỏ burgundy", "Nền kem ấm, hoạ tiết hoa mềm", "Bố cục một cột tối ưu cho di động"],
         description="Mẫu thiệp cưới tối giản sang trọng với sắc đỏ burgundy.", preview_image=IMG + "photo-1519741497674-611481863552?w=600"),
    dict(slug="toi-gian-nau", name="Tối giản - Nâu", category="wedding", style_tags=["Tối giản", "Thanh lịch"],
         badge="hot", layout="minimal", config={"palette": {"primary": "#6b4f3a", "bg": "#faf5ef", "text": "#3a2a1e"}, "font": "Cormorant Garamond"},
         highlights=["Tông nâu đất ấm áp", "Chữ serif thanh lịch"], description="Thiệp cưới tông nâu thanh lịch.",
         preview_image=IMG + "photo-1511285560929-80b456fea0bc?w=600"),
    dict(slug="song-hy-do", name="Song Hỷ - Đỏ", category="wedding", style_tags=["Truyền thống", "Chữ Hỷ"],
         layout="traditional", config={"palette": {"primary": "#b91c1c", "bg": "#fff7ed", "text": "#450a0a"}, "font": "Noto Serif"},
         highlights=["Chữ Song Hỷ truyền thống", "Viền hoạ tiết vàng"], description="Thiệp cưới truyền thống chữ Song Hỷ.",
         preview_image=IMG + "photo-1583939003579-730e3918a45a?w=600"),
    dict(slug="hoa-moc-xanh", name="Hoa Mộc - Xanh", category="wedding", style_tags=["Hoa", "Nhẹ nhàng"],
         badge="new", layout="floral", config={"palette": {"primary": "#166534", "bg": "#f4faf5", "text": "#14532d"}, "font": "Lora"},
         highlights=["Hoa mộc xanh dịu mắt", "Phù hợp tiệc cưới ngoài trời"], description="Thiệp cưới hoa mộc tông xanh.",
         preview_image=IMG + "photo-1465495976277-4387d4b0b4c6?w=600"),
    dict(slug="song-hy-xanh", name="Song Hỷ - Xanh", category="wedding", style_tags=["Truyền thống", "Xanh lá"],
         badge="new", layout="traditional", config={"palette": {"primary": "#14532d", "bg": "#f7f3e8", "text": "#1c2b1f"}, "font": "Noto Serif"},
         highlights=["Chữ Hỷ nền xanh lá", "Khung ảnh vòm cung"], description="Thiệp cưới truyền thống tông xanh lá.",
         preview_image=IMG + "photo-1522673607200-164d1b6ce486?w=600"),
    dict(slug="hoa-hong-phan", name="Hoa Hồng - Hồng phấn", category="wedding", style_tags=["Hoa", "Lãng mạn"],
         layout="floral", config={"palette": {"primary": "#be185d", "bg": "#fff5f7", "text": "#4a1d2f"}, "font": "Cormorant Garamond"},
         highlights=["Hoa hồng phấn mềm mại", "Chữ serif lãng mạn"], description="Thiệp cưới hoa hồng tông hồng phấn.",
         preview_image=IMG + "photo-1525258946800-98cfd641d0de?w=600"),
    dict(slug="sinh-nhat-pastel", name="Sinh nhật - Pastel", category="birthday", style_tags=["Vui nhộn", "Pastel"],
         layout="party", config={"palette": {"primary": "#db2777", "bg": "#fff1f7", "text": "#500724"}, "font": "Poppins"},
         highlights=["Bóng bay và confetti", "Màu pastel tươi sáng"], description="Thiệp mời sinh nhật pastel.",
         preview_image=IMG + "photo-1530103862676-de8c9debad1d?w=600"),
    dict(slug="su-kien-sang-trong", name="Sự kiện - Sang trọng", category="event", style_tags=["Sang trọng", "Tối màu"],
         layout="classic", config={"palette": {"primary": "#ca8a04", "bg": "#0f172a", "text": "#f8fafc"}, "font": "Montserrat"},
         highlights=["Nền tối viền vàng", "Phù hợp gala, khai trương"], description="Thiệp mời sự kiện sang trọng.",
         preview_image=IMG + "photo-1492684223066-81342ee5ff30?w=600"),
    dict(slug="ky-niem-ngay-cuoi", name="Kỷ niệm ngày cưới", category="anniversary", style_tags=["Lãng mạn"],
         layout="classic", config={"palette": {"primary": "#9d174d", "bg": "#fdf2f8", "text": "#500724"}, "font": "Playfair Display"},
         highlights=["Tông hồng lãng mạn", "Khung ảnh kỷ niệm"], description="Thiệp kỷ niệm ngày cưới.",
         preview_image=IMG + "photo-1518199266791-5375a83190b7?w=600"),
    dict(slug="loi-moi-tan-gia", name="Lời mời tân gia", category="invitation", style_tags=["Ấm cúng"],
         layout="floral", config={"palette": {"primary": "#c2410c", "bg": "#fff7ed", "text": "#431407"}, "font": "Lora"},
         highlights=["Tông cam ấm áp"], description="Thiệp mời tân gia, họp mặt.",
         preview_image=IMG + "photo-1556909114-f6e7ad7d3136?w=600"),
]


def _t(slug, name, category, tags, layout, primary, bg, text, font, photo, highlights, description, badge=None):
    return dict(slug=slug, name=name, category=category, style_tags=tags, badge=badge, layout=layout,
                config={"palette": {"primary": primary, "bg": bg, "text": text}, "font": font},
                highlights=highlights, description=description, preview_image=f"{IMG}photo-{photo}?w=600")


TEMPLATES += [
    # ---------- Wedding ----------
    _t("bien-xanh-ngoc", "Biển xanh - Ngọc", "wedding", ["Hiện đại", "Biển"], "modern", "#0e7490", "#f0fdfa", "#083344",
       "Montserrat", "1537633552985-df8429e8048b", ["Ảnh tràn viền, tên đặt trên ảnh", "Tông xanh ngọc mát mắt"],
       "Thiệp cưới hiện đại cho đám cưới biển hoặc ngoài trời."),
    _t("hoang-hon-cam-dat", "Hoàng hôn - Cam đất", "wedding", ["Hiện đại", "Ấm áp"], "modern", "#9a3412", "#fff7ed", "#431407",
       "Lora", "1532712938310-34cb3982ef74", ["Ảnh phong cảnh toàn màn hình", "Tông cam đất ấm áp"],
       "Thiệp cưới tông hoàng hôn, hợp ảnh cưới dã ngoại."),
    _t("den-trang-co-dien", "Đen trắng - Cổ điển", "wedding", ["Sang trọng", "Đen trắng"], "luxury", "#c8a96a", "#121212", "#f5f0e6",
       "Cormorant Garamond", "1460978812857-470ed1c77af0", ["Nền đen viền vàng art-deco", "Ảnh đen trắng điện ảnh"],
       "Thiệp cưới sang trọng phong cách điện ảnh cổ điển.", "hot"),
    _t("nhan-cuoi-vang-kim", "Nhẫn cưới - Vàng kim", "wedding", ["Sang trọng", "Vàng kim"], "luxury", "#d4af37", "#0f1b2d", "#f3ead7",
       "Playfair Display", "1606800052052-a08af7148866", ["Nền xanh navy và chữ vàng kim", "Khung viền hình học"],
       "Thiệp cưới vàng kim trên nền navy, quý phái."),
    _t("le-duong-trang", "Lễ đường - Trắng", "wedding", ["Thanh lịch", "Sân vườn"], "classic", "#5f7a61", "#fbfbf7", "#26332a",
       "Cormorant Garamond", "1469371670807-013ccf25f16a", ["Khung viền mảnh tinh tế", "Tông xanh sage nhẹ nhàng"],
       "Thiệp cưới thanh lịch cho lễ cưới sân vườn."),
    _t("mr-mrs-moc-mac", "Mr & Mrs - Mộc mạc", "wedding", ["Mộc mạc", "Polaroid"], "polaroid", "#7c5a3a", "#f8f1e7", "#3b2a1a",
       "Lora", "1507504031003-b417219a0fde", ["Ảnh kiểu polaroid dán băng keo", "Chữ viết tay mộc mạc"],
       "Thiệp cưới phong cách rustic, ảnh polaroid.", "new"),
    _t("hoa-cuoi-hong-dao", "Hoa cưới - Hồng đào", "wedding", ["Hoa", "Ngọt ngào"], "floral", "#db2777", "#fff1f5", "#500724",
       "Playfair Display", "1494955870715-979ca4f13bf0", ["Ảnh khung vòm cung", "Hoa trang trí bốn góc"],
       "Thiệp cưới hoa hồng đào ngọt ngào."),
    _t("canh-dong-vintage", "Cánh đồng - Vintage", "wedding", ["Vintage", "Polaroid"], "polaroid", "#8b5e3c", "#f5efe6", "#3d2817",
       "Noto Serif", "1546032996-6dfacbacbf3f", ["Tông giấy cũ vintage", "Album ảnh xếp lệch"],
       "Thiệp cưới vintage tông nâu giấy cũ."),
    _t("banh-cuoi-pastel", "Bánh cưới - Pastel", "wedding", ["Tối giản", "Pastel"], "minimal", "#c08497", "#fdf7f9", "#4a2c36",
       "Cormorant Garamond", "1535254973040-607b474cb50d", ["Tông hồng pastel dịu", "Chữ viết tay Great Vibes"],
       "Thiệp cưới tối giản tông pastel."),
    _t("tiec-cuoi-san-vuon", "Tiệc cưới - Sân vườn", "wedding", ["Sân vườn", "Xanh lá"], "classic", "#4d7c0f", "#f7fbef", "#1a2e05",
       "Lora", "1511795409834-ef04bbd61622", ["Tông xanh lá tươi", "Lịch trình tiệc rõ ràng"],
       "Thiệp cưới tiệc sân vườn tươi mát."),
    _t("nhan-va-hoa-hong", "Nhẫn & Hoa hồng", "wedding", ["Tối giản", "Lãng mạn"], "minimal", "#9f1239", "#fff8f8", "#4c0519",
       "Playfair Display", "1515934751635-c81c6bc9a2d8", ["Sắc đỏ rượu vang", "Bố cục tối giản"],
       "Thiệp cưới tối giản sắc đỏ rượu vang.", "new"),
    # ---------- Birthday / baby ----------
    _t("sinh-nhat-bang-phan", "Sinh nhật - Bảng phấn", "birthday", ["Vui nhộn", "Tối màu"], "party", "#f59e0b", "#1f2937", "#f9fafb",
       "Poppins", "1558636508-e0db3814bd1d", ["Nền bảng phấn tối", "Confetti nhiều màu"], "Thiệp sinh nhật nền tối vui nhộn."),
    _t("sinh-nhat-nen-lung-linh", "Sinh nhật - Nến lung linh", "birthday", ["Hiện đại", "Ấm áp"], "modern", "#ea580c", "#fffaf0", "#431407",
       "Montserrat", "1464349153735-7db50ed83c84", ["Ảnh bánh và nến tràn viền", "Tông cam ấm"],
       "Thiệp sinh nhật hiện đại với ảnh tràn viền.", "hot"),
    _t("sinh-nhat-bong-bay", "Sinh nhật - Bóng bay", "birthday", ["Vui nhộn", "Rực rỡ"], "party", "#2563eb", "#eff6ff", "#172554",
       "Poppins", "1504196606672-aef5c9cefc92", ["Bóng bay nhiều màu", "Phù hợp mọi lứa tuổi"], "Thiệp sinh nhật bóng bay rực rỡ."),
    _t("sinh-nhat-nhiet-doi", "Sinh nhật - Nhiệt đới", "birthday", ["Trẻ em", "Nhiệt đới"], "party", "#16a34a", "#fefce8", "#14532d",
       "Poppins", "1496843916299-590492c751f4", ["Tông xanh vàng nhiệt đới", "Dành cho bé"], "Thiệp sinh nhật bé phong cách nhiệt đới.", "new"),
    _t("day-thang-be-yeu", "Đầy tháng bé yêu", "birthday", ["Em bé", "Polaroid"], "polaroid", "#0284c7", "#f0f9ff", "#0c4a6e",
       "Lora", "1519689680058-324335c77eba", ["Ảnh bé kiểu polaroid", "Tông xanh dịu"], "Thiệp mời tiệc đầy tháng cho bé."),
    _t("thoi-noi-am-ap", "Thôi nôi - Ấm áp", "birthday", ["Em bé", "Tối giản"], "minimal", "#d97706", "#fffbeb", "#451a03",
       "Cormorant Garamond", "1555252333-9f8e92e65df9", ["Tông kem vàng ấm", "Bố cục nhẹ nhàng"], "Thiệp mời tiệc thôi nôi."),
    # ---------- Event ----------
    _t("hoi-thao-chuyen-nghiep", "Hội thảo - Chuyên nghiệp", "event", ["Doanh nghiệp", "Hiện đại"], "modern", "#1d4ed8", "#f8fafc", "#0f172a",
       "Montserrat", "1540575467063-178a50c2df87", ["Thông tin chương trình rõ ràng", "Tông xanh doanh nghiệp"],
       "Thư mời hội thảo, sự kiện doanh nghiệp."),
    _t("tat-nien-bung-no", "Tất niên - Bùng nổ", "event", ["Tiệc", "Sang trọng"], "luxury", "#eab308", "#0b0b1a", "#f8fafc",
       "Montserrat", "1505236858219-8359eb29e329", ["Nền tối chữ vàng", "Hợp tiệc tất niên công ty"],
       "Thiệp mời tiệc tất niên, year end party.", "hot"),
    _t("dem-nhac-neon", "Đêm nhạc - Neon", "event", ["Âm nhạc", "Neon"], "luxury", "#22d3ee", "#0a0a14", "#e0f2fe",
       "Poppins", "1514525253161-7a46d19cd819", ["Hiệu ứng neon xanh", "Hợp đêm nhạc, liveshow"], "Thiệp mời đêm nhạc phong cách neon."),
    _t("le-tot-nghiep", "Lễ tốt nghiệp", "event", ["Tốt nghiệp", "Trang trọng"], "classic", "#1e3a8a", "#f8fafc", "#0f172a",
       "Playfair Display", "1627556704290-2b1f5853ff78", ["Tông xanh học thuật", "Khung viền trang trọng"],
       "Thiệp mời dự lễ tốt nghiệp.", "new"),
    _t("gala-sanh-tiec", "Gala - Sảnh tiệc", "event", ["Gala", "Sang trọng"], "luxury", "#c9a227", "#1c1410", "#f5ecd7",
       "Cormorant Garamond", "1510076857177-7470076d4098", ["Nền nâu sẫm viền vàng", "Hợp gala, dạ tiệc"], "Thiệp mời gala dinner sang trọng."),
    _t("giang-sinh-am-ap", "Giáng sinh ấm áp", "event", ["Giáng sinh", "Lễ hội"], "floral", "#b91c1c", "#fdf6f0", "#450a0a",
       "Lora", "1543589077-47d81606c1bf", ["Tông đỏ Noel", "Hoa văn trang trí"], "Thiệp mời tiệc Giáng sinh."),
    # ---------- Anniversary ----------
    _t("ky-niem-hoang-hon", "Kỷ niệm - Hoàng hôn", "anniversary", ["Lãng mạn", "Hiện đại"], "modern", "#be123c", "#fff1f2", "#4c0519",
       "Playfair Display", "1516589178581-6cd7833ae3b2", ["Ảnh hoàng hôn tràn viền", "Tông hồng đỏ"], "Thiệp kỷ niệm ngày yêu, ngày cưới."),
    _t("ky-niem-song-hanh", "Kỷ niệm - Song hành", "anniversary", ["Polaroid", "Ấm áp"], "polaroid", "#c2410c", "#fff7ed", "#431407",
       "Lora", "1474552226712-ac0f0961a954", ["Album polaroid kỷ niệm", "Chữ viết tay"], "Thiệp kỷ niệm với album ảnh polaroid."),
    # ---------- Invitation ----------
    _t("tan-gia-hien-dai", "Tân gia - Hiện đại", "invitation", ["Tân gia", "Hiện đại"], "modern", "#0f766e", "#f0fdfa", "#042f2e",
       "Montserrat", "1600585154340-be6161a56a0c", ["Ảnh ngôi nhà tràn viền", "Tông xanh teal"], "Thiệp mời tân gia nhà mới."),
    _t("hop-mat-ca-phe", "Họp mặt cà phê", "invitation", ["Thân mật", "Polaroid"], "polaroid", "#78350f", "#fdf8f3", "#2b1606",
       "Lora", "1495474472287-4d71bcdd2085", ["Tông nâu cà phê", "Ảnh polaroid"], "Thiệp mời họp mặt, cà phê cuối tuần."),
    _t("hop-lop-than-tinh", "Họp lớp - Thân tình", "invitation", ["Họp lớp", "Vui vẻ"], "classic", "#7c3aed", "#faf5ff", "#2e1065",
       "Poppins", "1529634806980-85c3dd6d34ac", ["Tông tím trẻ trung", "Lịch trình buổi họp"], "Thiệp mời họp lớp, họp mặt bạn bè."),
    _t("tiec-toi-than-mat", "Tiệc tối thân mật", "invitation", ["Sang trọng", "Ấm cúng"], "luxury", "#d6a354", "#1a1512", "#f3e9dc",
       "Cormorant Garamond", "1517248135467-4c7edcad34c4", ["Nền tối ấm cúng", "Viền vàng tinh tế"], "Thiệp mời tiệc tối thân mật."),
]


def get_or_create_user(db, email, password, name, role, sync_password=False):
    u = db.scalar(select(User).where(User.email == email))
    if not u:
        u = User(email=email, password_hash=hash_password(password), full_name=name, role=role)
        db.add(u)
        db.flush()
    elif sync_password and not verify_password(password, u.password_hash):
        u.password_hash = hash_password(password)  # keep admin password in step with ADMIN_PASSWORD
    return u


def main() -> None:
    s = get_settings()
    if s.database_url.startswith("sqlite"):
        Base.metadata.create_all(engine)
    db = SessionLocal()
    admin = get_or_create_user(db, s.admin_email, s.admin_password, "Admin", "admin", sync_password=True)
    demo = get_or_create_user(db, "demo@example.com", "Demo@12345", "Demo User", "user")

    tpls = {}
    for i, t in enumerate(TEMPLATES):
        row = db.scalar(select(Template).where(Template.slug == t["slug"]))
        if not row:
            row = Template(sort_order=i, **t)
            db.add(row)
            db.flush()
        tpls[t["slug"]] = row

    soon = datetime.now(timezone.utc) + timedelta(days=60)
    cards = [
        ("minh-anh-va-linh-2026", "Minh Anh & Linh", "toi-gian-do-dam", "active",
         dict(host_names="Minh Anh & Linh", subtitle="Save the date", message="Trân trọng báo tin lễ thành hôn của con chúng tôi.",
              event_datetime=soon.replace(hour=11, minute=0).isoformat(), lunar_date="(Tức ngày 15 tháng Chạp năm Bính Ngọ)",
              ceremony_datetime=soon.replace(hour=2, minute=0).isoformat(), ceremony_place="Tư gia nhà gái",
              venue="Trung tâm tiệc cưới Hoa Sen", address="12 Tràng Thi, Hoàn Kiếm, Hà Nội",
              maps_url="https://maps.google.com/?q=Trang+Thi+Hanoi",
              cover_image=IMG + "photo-1519741497674-611481863552?w=1200",
              images=[IMG + "photo-1511285560929-80b456fea0bc?w=800", IMG + "photo-1465495976277-4387d4b0b4c6?w=800",
                      IMG + "photo-1583939003579-730e3918a45a?w=800", IMG + "photo-1522673607200-164d1b6ce486?w=800"],
              host_a=dict(name="Nguyễn Minh Anh", role="Trưởng nam", father="Nguyễn Văn Hải", mother="Trần Thị Thu", address="Ba Đình, Hà Nội"),
              host_b=dict(name="Lê Thùy Linh", role="Út nữ", father="Lê Quang Vinh", mother="Phạm Thị Hoa", address="Đống Đa, Hà Nội"),
              schedule=[dict(time="17:30", label="Đón khách"), dict(time="18:00", label="Khai tiệc"),
                        dict(time="18:30", label="Nghi thức cưới"), dict(time="19:00", label="Cắt bánh & nâng ly")],
              dress_code="Tông pastel hoặc trắng kem", gifts=[],
              closing="Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!")),
        ("sinh-nhat-bao-an-5-tuoi", "Sinh nhật Bảo An 5 tuổi", "sinh-nhat-pastel", "trial",
         dict(host_names="Bé Bảo An", subtitle="Mời bạn đến dự tiệc sinh nhật", message="Cùng chơi và ăn bánh nhé!",
              event_datetime=(soon - timedelta(days=30)).isoformat(), venue="Nhà hàng Sao Mai", address="45 Cầu Giấy, Hà Nội",
              maps_url="https://maps.google.com/?q=Cau+Giay", cover_image=IMG + "photo-1530103862676-de8c9debad1d?w=1200", images=[])),
        ("ky-niem-10-nam-hung-lan", "10 năm Hùng & Lan", "ky-niem-ngay-cuoi", "active",
         dict(host_names="Hùng & Lan", subtitle="Kỷ niệm 10 năm ngày cưới", message="Mười năm yêu thương, mời bạn cùng chung vui.",
              event_datetime=(soon + timedelta(days=20)).isoformat(), venue="Nhà hàng Hồ Tây", address="Tây Hồ, Hà Nội",
              maps_url="https://maps.google.com/?q=Tay+Ho", cover_image=IMG + "photo-1518199266791-5375a83190b7?w=1200", images=[])),
    ]
    entries = [
        ("Chị Hà", "Chúc hai bạn trăm năm hạnh phúc!", "attending"),
        ("Anh Tuấn", "Rất tiếc mình bận công tác, chúc mừng nhé.", "busy"),
        ("Thu Trang", "Mình sẽ cố gắng sắp xếp, chúc mừng hai bạn!", "maybe"),
    ]
    for slug, title, tpl_slug, status, content in cards:
        if db.scalar(select(Card).where(Card.slug == slug)):
            continue
        card = Card(owner_id=demo.id, template_id=tpls[tpl_slug].id, slug=slug, title=title, content=content,
                    palette={}, status=status,
                    trial_expires_at=datetime.now(timezone.utc) + timedelta(days=s.trial_days),
                    activated_at=datetime.now(timezone.utc) if status == "active" else None)
        db.add(card)
        db.flush()
        for name, msg, rsvp in entries:
            db.add(GuestbookEntry(card_id=card.id, guest_name=name, message=msg, rsvp=rsvp))
    db.commit()
    # Passwords are never printed (hosted logs are readable). Defaults for local dev are in README / HUONG_DAN.md.
    print(f"Seeded. Admin: {admin.email}   Demo user: demo@example.com")


if __name__ == "__main__":
    main()
