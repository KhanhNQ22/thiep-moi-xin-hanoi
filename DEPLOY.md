# Deploy miễn phí: Neon (database) + Render (backend) + Vercel (frontend)

Kết quả: một link dạng `https://thiep-moi-xin.vercel.app` để gửi cho người khác xem thử.

```
Trình duyệt ─► Vercel (Next.js) ─► Render (FastAPI) ─► Neon (PostgreSQL)
```

Làm theo đúng thứ tự: **Neon → Render → Vercel → cập nhật Render**.

## 1. Neon: tạo database PostgreSQL

1. Vào https://neon.tech, đăng ký bằng tài khoản GitHub.
2. **Create project**: tên `thiep-moi-xin`, Region chọn **Singapore**.
3. Ở trang tổng quan bấm **Connect**, copy chuỗi kết nối dạng `postgresql://user:matkhau@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`. Giữ lại chuỗi này (mật khẩu của database, không đưa cho ai và không commit lên GitHub).

## 2. Render: chạy backend

1. Vào https://render.com, đăng ký bằng GitHub.
2. **New +** → **Blueprint** → chọn repo `thiep-moi-xin-hanoi` (cho phép Render truy cập repo). Render đọc file `render.yaml` ở thư mục gốc.
3. Điền các biến được hỏi:

| Biến | Giá trị |
|---|---|
| `DATABASE_URL` | chuỗi kết nối Neon ở bước 1 |
| `ADMIN_PASSWORD` | mật khẩu admin bạn tự đặt (mạnh, không dùng `Admin@12345`) |
| `CORS_ORIGINS` | tạm `http://localhost:3000` (sẽ sửa ở bước 4) |
| `SITE_URL` | tạm `http://localhost:3000` (sẽ sửa ở bước 4) |
| `BANK_ACCOUNT_NO` | `0000000000` (QR mẫu) hoặc số tài khoản thật của bạn |
| `BANK_ACCOUNT_NAME` | `NGUYEN VAN A` hoặc tên chủ tài khoản thật |

4. Bấm **Apply**, đợi build 5-10 phút (lần đầu cài thư viện, tạo bảng, nạp dữ liệu mẫu).
5. Xong, Render cho địa chỉ dạng `https://thiep-moi-xin-api.onrender.com`. Mở `địa-chỉ/health` phải thấy `{"status":"ok"}` và `địa-chỉ/docs` thấy trang Swagger.

## 3. Vercel: chạy frontend

1. Vào https://vercel.com, đăng ký bằng GitHub.
2. **Add New → Project** → import repo `thiep-moi-xin-hanoi`.
3. **Root Directory**: bấm Edit, chọn thư mục **`frontend`**. Framework tự nhận Next.js.
4. Mục **Environment Variables**, thêm 2 biến:

| Biến | Giá trị |
|---|---|
| `NEXT_PUBLIC_API_URL` | địa chỉ Render ở bước 2, ví dụ `https://thiep-moi-xin-api.onrender.com` (không có dấu `/` cuối) |
| `NEXT_PUBLIC_SITE_URL` | địa chỉ Vercel dự kiến, ví dụ `https://thiep-moi-xin.vercel.app` (tên project trùng tên bạn đặt) |

5. **Deploy**, đợi 2-3 phút. Địa chỉ cuối cùng hiện ở trang project (tab Domains). Nếu khác dự kiến, sửa `NEXT_PUBLIC_SITE_URL` cho khớp rồi **Redeploy**.

## 4. Cập nhật Render để cho phép Vercel gọi API

Vào Render → service `thiep-moi-xin-api` → **Environment**, sửa:

- `CORS_ORIGINS` = địa chỉ Vercel (ví dụ `https://thiep-moi-xin.vercel.app`)
- `SITE_URL` = địa chỉ Vercel

Lưu, Render tự khởi động lại. Xong! Mở địa chỉ Vercel và thử đăng nhập `demo@example.com` / `Demo@12345`. Admin: `admin@example.com` với mật khẩu bạn đặt ở bước 2.

## Lưu ý quan trọng khi dùng gói miễn phí

- **Backend "ngủ"** sau 15 phút không có ai dùng. Lần mở đầu tiên sau đó chậm 30-60 giây, trang chủ có thể hiện chưa có mẫu thiệp: chờ 1 phút rồi tải lại. Trước khi gửi HR, bạn mở link demo một lần cho backend thức dậy. Có thể ghi chú này trong CV/email.
- **Ảnh upload sẽ mất** khi backend khởi động lại (ổ đĩa tạm). Thiệp mẫu không ảnh hưởng vì ảnh lấy từ Unsplash. Muốn giữ ảnh lâu dài thì cấu hình AWS S3 (xem README).
- **Mật khẩu demo** `demo@example.com` / `Demo@12345` là công khai, ai cũng đăng nhập được. Chỉ dùng cho demo, không nhập dữ liệu thật.
- Cập nhật code: sửa → commit → push lên GitHub, Render và Vercel tự deploy lại.
