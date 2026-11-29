# thiep_moi_xin_hanoi – Online Invitation Card Platform

Nền tảng tạo thiệp mời online (cưới, sinh nhật, sự kiện, kỷ niệm) – *An online invitation builder (wedding, birthday, event, anniversary).*

## 🚀 Dùng thử ngay / Live demo

**👉 https://thiep-moi-xin.vercel.app** (không cần cài đặt, bấm vào là xem được / no installation needed, just open the link)

| | |
|---|---|
| Tài khoản người dùng / User | `demo@example.com` · `Demo@12345` |
| Thiệp mẫu để xem / Sample card | https://thiep-moi-xin.vercel.app/c/minh-anh-va-linh-2026 |
| Tài liệu API / API docs | https://thiep-moi-xin-api.onrender.com/docs |

> ⏳ **Lưu ý:** dự án chạy trên gói miễn phí nên máy chủ tự "ngủ" khi lâu không có người dùng. **Lần mở đầu có thể phải chờ khoảng 1 phút** (danh sách mẫu thiệp có thể chưa hiện ngay), sau đó web chạy bình thường. Nếu trang chưa tải đủ, vui lòng chờ khoảng 1 phút rồi tải lại (F5).
>
> *Note: hosted on free tiers, so the server sleeps when idle. **The first visit may take about 1 minute** to wake up (the template list may be empty at first). If the page looks incomplete, wait a minute and refresh.*

**Stack:** FastAPI · SQLAlchemy 2.0 · Alembic · Pydantic v2 · PostgreSQL · Next.js (App Router) · TypeScript · Tailwind · AWS S3 (boto3) · Firebase Auth (optional) · Docker Compose.

## Ảnh chụp màn hình / Screenshots

**Trang chủ** (sáng/tối, VI/EN, responsive)

![Trang chủ](docs/screenshots/01-trang-chu.jpg)

**Bộ sưu tập 39 mẫu thiệp** (lọc theo danh mục, tìm kiếm)

![Bộ sưu tập mẫu](docs/screenshots/02-bo-suu-tap-mau.jpg)

**Trình tạo thiệp** với xem trước trực tiếp trên khung điện thoại / máy tính

![Trình tạo thiệp](docs/screenshots/04-trinh-tao-thiep.jpg)

**Thiệp của khách mời** (mở thiệp, album, lịch, chỉ đường, lịch trình, sổ lưu bút + RSVP)

<p>
  <img src="docs/screenshots/05a-thiep-mo-dau.jpg" width="30%" alt="Mở thiệp" />
  <img src="docs/screenshots/05b-thiep-noi-dung.jpg" width="30%" alt="Nội dung thiệp" />
  <img src="docs/screenshots/05c-thiep-chi-tiet.jpg" width="30%" alt="Album và thông tin tiệc" />
</p>

**Trang quản trị** (thống kê, mẫu thiệp, thiệp, lời chúc, duyệt thanh toán)

![Quản trị mẫu thiệp](docs/screenshots/06b-quan-tri-mau-thiep.jpg)

## Tính năng / Features

- Bộ sưu tập mẫu thiệp có lọc theo danh mục, tìm kiếm, trang chi tiết + demo. Giao diện VI/EN, dark/light.
- Đăng ký/đăng nhập (JWT, hoặc Firebase ID token tùy chọn). Mỗi thiệp thuộc về một user.
- Card Builder: live preview mobile/desktop, chọn mẫu/màu/font, upload ảnh (S3 hoặc `/uploads` local), slug tự động (`/c/minh-anh-va-linh-2026`), copy link.
- Trang khách `/c/[slug]`: hiệu ứng mở thiệp, Sổ lưu bút + RSVP, 404 khi thiệp ẩn/hết hạn, OpenGraph động (`generateMetadata`), `sitemap.ts`, `robots.ts`.
- Mô hình dùng thử 3 ngày → thanh toán 199.000đ bằng **VietQR**; user bấm "Đã thanh toán", admin xác nhận để kích hoạt.
- Admin `/admin`: thống kê, CRUD mẫu thiệp, quản lý thiệp (ẩn/xóa), kiểm duyệt lời chúc, duyệt thanh toán. API `/api/v1/admin/*` yêu cầu role admin.

## Kiến trúc

```
Browser ─► Next.js (SSR + OG metadata) ─► FastAPI /api/v1 ─► PostgreSQL
                                           ├─► S3 (hoặc ./uploads)
                                           └─► Firebase Admin (verify ID token, tùy chọn)
```

Chi tiết ERD và danh sách endpoint: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Swagger: `http://localhost:8000/docs`.

## Chạy nhanh trên Windows (không cần Docker)

Nhấp đúp `run-dev.bat`. Hướng dẫn chi tiết: [HUONG_DAN.md](HUONG_DAN.md).

## Chạy bằng Docker

```bash
docker compose up --build
```

Web: http://localhost:3000 · API docs: http://localhost:8000/docs. Container backend tự chạy `alembic upgrade head` và `seed.py`.

## Chạy thủ công (không cần Docker)

```bash
# Backend (SQLite mặc định cho dev)
cd backend
python -m venv .venv && .venv\Scripts\activate        # Windows
pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

Dùng PostgreSQL: đặt `DATABASE_URL=postgresql+psycopg://...` trong `backend/.env` rồi `alembic upgrade head`.

## Tài khoản demo

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@example.com` | `Admin@12345` |
| User | `demo@example.com` | `Demo@12345` |

Đổi mật khẩu admin qua `ADMIN_EMAIL` / `ADMIN_PASSWORD` trước khi seed. Thiệp mẫu: `/c/minh-anh-va-linh-2026`.

## Cấu hình thanh toán VietQR

Điền thông tin tài khoản của bạn trong `backend/.env`: `BANK_BIN`, `BANK_ACCOUNT_NO`, `BANK_ACCOUNT_NAME`, `CARD_PRICE_VND`. QR được tạo qua `img.vietqr.io`. Không commit thông tin thật vào Git.

## API chính

| Nhóm | Endpoint |
|---|---|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/firebase`, `GET /auth/me` |
| Mẫu thiệp | `GET /templates`, `GET /templates/{slug}` |
| Thiệp | `POST /cards`, `GET /cards/mine`, `PATCH/DELETE /cards/{id}` |
| Công khai | `GET /public/cards/{slug}`, `GET/POST /public/cards/{slug}/guestbook` |
| Upload | `POST /uploads` |
| Thanh toán | `POST /cards/{id}/payments`, `POST /payments/{id}/submit` |
| Admin | `/admin/stats`, `/admin/templates`, `/admin/cards`, `/admin/guestbook`, `/admin/payments/{id}/confirm` |

## Kiểm thử

```bash
cd backend && python -m pytest        # 7 integration tests
cd frontend && npm run typecheck && npm run build
```

## Deploy miễn phí (Neon + Render + Vercel)

Xem hướng dẫn từng bước: [DEPLOY.md](DEPLOY.md). Cấu hình backend nằm ở [render.yaml](render.yaml).

## Deploy AWS (EC2 + RDS + S3) và tên miền

1. **RDS:** tạo PostgreSQL 16, security group chỉ cho phép EC2. `DATABASE_URL=postgresql+psycopg://user:pass@<rds-endpoint>:5432/thiep`.
2. **S3:** tạo bucket, cho phép đọc công khai thư mục `cards/` (bucket policy). Tạo IAM user chỉ có `s3:PutObject` trên bucket, điền `AWS_S3_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`.
3. **EC2:** Ubuntu, cài Docker. Clone repo, tạo `backend/.env` (đặt `SECRET_KEY` dài ngẫu nhiên, `CORS_ORIGINS=https://example.com`, `SITE_URL=https://example.com`), bỏ service `db` trong compose.
4. Build frontend với `NEXT_PUBLIC_SITE_URL=https://example.com` và `NEXT_PUBLIC_API_URL=https://example.com`, rồi `docker compose up -d --build`.
5. **Nginx:** dùng [deploy/nginx.conf](deploy/nginx.conf) làm reverse proxy; **SSL:** `sudo certbot --nginx -d example.com` (hoặc dùng Cloudflare proxy + Origin cert).
6. **Tên miền:** trỏ bản ghi A của domain về Elastic IP của EC2.

## Điểm nhấn kỹ thuật khi phỏng vấn

- Tách lớp rõ ràng: `api` / `schemas` / `models` / `services` / `core`; Pydantic v2 validate đầu vào; lỗi REST chuẩn (401/403/404/409/422).
- Vòng đời thiệp (trial → active → expired) tính theo thời gian ở `services/billing.py`, ẩn thiệp hết hạn khỏi trang công khai.
- Upload kiểm tra magic bytes (không tin Content-Type) + giới hạn dung lượng; S3 có fallback local.
- Mật khẩu băm PBKDF2-SHA256 có salt; JWT; Firebase là lựa chọn bổ sung.
- SSR + `generateMetadata` cho OpenGraph; sitemap/robots động.
- Có thể mở rộng: webhook ngân hàng (SePay/PayOS) thay cho duyệt thủ công, rate limiting cho guestbook.

## Ghi chú

Giao diện lấy cảm hứng từ luồng của các dịch vụ thiệp online nhưng thương hiệu, mẫu thiệp và nội dung là của dự án này. Ảnh mẫu dùng Unsplash qua URL.
