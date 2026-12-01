# CLAUDE.md – backend-python/

Luật cho backend FastAPI. Yêu cầu gốc nằm ở `../requirement/` (chia thư mục con theo nhóm: `nguoi-dung/`, `phim-va-rap/`, `dat-ve/`, `quan-tri/`, `giao-dien/`, `bao-mat/`, `tong-quan/`; xem `../requirement/README.md`).

## Cấu trúc (không phá vỡ)
```
app/
├─ main.py            # tạo app, gắn middleware, router, SPA
├─ core/              # config, database, security, deps, errors, types (dùng chung, không chứa nghiệp vụ)
├─ middleware/        # security_headers, csrf
├─ modules/<tên>/     # MỖI MODULE MỘT THƯ MỤC
│   ├─ models.py      # SQLAlchemy
│   ├─ schemas.py     # Pydantic (vào/ra)
│   ├─ repository.py  # truy vấn DB, không có luật nghiệp vụ
│   ├─ service.py     # luật nghiệp vụ, ném AppError
│   └─ router.py      # HTTP, mỏng: validate → gọi service → trả schema
└─ seed.py
tests/
```
Modules: `users` (kèm router `/profile`), `auth`, `memberships`, `concessions`, `movies`, `cinemas`, `showtimes`, `bookings`, `payments`, `admin`.
Hạng thẻ và hạn mức chỉ định nghĩa ở `modules/memberships/tiers.py` (đồng bộ `../requirement/nguoi-dung/membership.md`); `bookings` gọi `memberships`, **không** ngược lại.

## Quy tắc
1. **Không gộp module.** Module A không import `repository`/`models` nội bộ của module B; chỉ gọi `service` (hoặc schema) công khai của B. `admin` chỉ điều phối service, không chứa truy vấn riêng ngoài thống kê.
2. Router không chứa truy vấn DB hay luật nghiệp vụ.
3. Lỗi nghiệp vụ dùng `AppError` (`core/errors.py`) với `code` ổn định (snake_case); frontend dịch theo `code`.
4. **Không tin client**: giá, tổng tiền, quyền đều tính/kiểm tra ở server.
5. Mọi chuỗi tự do đi qua `PlainText` (`core/types.py`); thêm trường văn bản mới phải dùng kiểu này.
6. Không `eval`, không ghép SQL bằng chuỗi, không log mật khẩu/token.
7. Thời gian lưu UTC (`UTCDateTime`). Tiền là số nguyên VND.
8. Format: PEP 8, type hints đầy đủ, `from __future__ import annotations`, dòng ≤ 100, import theo thứ tự stdlib → bên thứ ba → nội bộ. Docstring ngắn ở service/hàm công khai.
9. Thêm/đổi API → cập nhật `../requirement/<nhóm>/<module>.md` **trước** (tra nhóm ở `../requirement/README.md`).
10. Mỗi module có test trong `tests/`; thay đổi bảo mật phải chạy `pytest tests/test_security.py`.

- **Không bao giờ xoá `cinema.db`** (database thật của người dùng) trong lệnh kiểm thử; test dùng DB tạm (`tests/conftest.py`), server thử dùng `DATABASE_URL` trỏ file tạm.
- Avatar: mọi ảnh phải đi qua `users/avatar.py` (xác thực bằng Pillow + mã hoá lại WebP). Không lưu file người dùng tải lên ra đĩa.
- Admin xem người dùng **chỉ đọc** (`AdminUserOut` không có mật khẩu); không thêm endpoint sửa/xoá/khoá người dùng.

## Bảo mật bắt buộc (xem `../requirement/bao-mat/security.md`)
- Middleware `SecurityHeadersMiddleware` đặt `X-Frame-Options: DENY` + CSP `frame-ancestors 'none'` cho **mọi** phản hồi. Không được tắt/ngoại lệ theo đường dẫn.
- `CsrfMiddleware` bắt buộc cho request ghi.
- Cookie phiên `HttpOnly`, `SameSite=Lax`.

## Lệnh
```powershell
python -m venv .venv ; .\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
python -m app.seed            # nạp dữ liệu mẫu
uvicorn app.main:app --reload # http://127.0.0.1:8000
pytest
```

## Khi hoàn thành việc
Ghi một dòng vào `MEMORY.md`.
