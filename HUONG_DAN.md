# Hướng dẫn chạy và dùng thử (dành cho nhà tuyển dụng)

Ứng dụng web tạo thiệp mời online (cưới, sinh nhật, sự kiện, kỷ niệm, lời mời).
Backend: FastAPI + SQLAlchemy. Frontend: Next.js + TypeScript + Tailwind.

## 1. Chạy trên máy (Windows, không cần Docker)

Yêu cầu: **Python 3.11+** và **Node.js 20+**.

1. Nhấp đúp file `run-dev.bat` ở thư mục gốc.
2. Chờ vài phút (lần đầu cài thư viện). Hai cửa sổ BACKEND và FRONTEND sẽ mở, trình duyệt tự vào http://localhost:3000.
3. Tắt: đóng hai cửa sổ đó. Chạy lại: nhấp đúp `run-dev.bat`. Muốn xóa dữ liệu, tạo lại dữ liệu mẫu: `.\run-dev.bat -Reset` (PowerShell).

Chạy bằng Docker (PostgreSQL): `docker compose up --build`.

| Địa chỉ | Nội dung |
|---|---|
| http://localhost:3000 | Trang web |
| http://localhost:3000/admin | Trang quản trị |
| http://localhost:8000/docs | Tài liệu API (Swagger) |

## 2. Tài khoản demo

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Người dùng | `demo@example.com` | `Demo@12345` |
| Quản trị | `admin@example.com` | `Admin@12345` |

Thiệp mẫu đã có sẵn: http://localhost:3000/c/minh-anh-va-linh-2026

## 3. Gợi ý các chức năng để xem

1. **Mẫu thiệp:** 39 mẫu, lọc theo danh mục, xem demo từng mẫu.
2. **Tạo thiệp:** chọn mẫu, nhập nội dung, thiệp cập nhật trực tiếp trong khung điện thoại/máy tính, tải ảnh lên, lưu để nhận link chia sẻ.
3. **Trang khách mời:** mở link thiệp, hiệu ứng mở thiệp, gửi lời chúc và xác nhận tham dự (RSVP).
4. **Thiệp của tôi:** quản lý thiệp, ẩn/xóa lời chúc, thanh toán bằng mã VietQR (thiệp dùng thử 3 ngày).
5. **Quản trị:** thống kê, quản lý mẫu thiệp, thiệp, lời chúc, duyệt thanh toán.

Thêm: giao diện tiếng Việt/tiếng Anh, chế độ sáng/tối, hiển thị tốt trên điện thoại.

## 4. Cấu trúc và kiểm thử

- Kiến trúc, sơ đồ bảng, danh sách API: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Tổng quan, hướng dẫn deploy AWS: [README.md](README.md)
- Chạy test: `cd backend && python -m pytest`; kiểm tra frontend: `cd frontend && npm run typecheck && npm run build`
