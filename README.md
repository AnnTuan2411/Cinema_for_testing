# CineBook – Web đặt vé xem phim

Backend **FastAPI + SQLite**, frontend **React + Vite + TypeScript** (GSAP, Lenis, React Bits). Giao diện tiếng Việt, chuyển được sang tiếng Anh.

```
requirement/      Yêu cầu từng module (Markdown), chia thư mục con theo nhóm → CLAUDE.md, MEMORY.md, README.md (mục lục)
backend-python/   API, chia module trong app/modules    → CLAUDE.md, MEMORY.md
react-ui/         Giao diện, chia theo feature          → CLAUDE.md, MEMORY.md
```

## Chạy lần đầu

**1. Backend** (PowerShell)
```powershell
cd backend-python
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
Copy-Item .env.example .env      # đặt ADMIN_PASSWORD trong .env (hoặc để trống để seed sinh ngẫu nhiên và in ra)
uvicorn app.main:app --reload
```
Lần chạy đầu tự nạp dữ liệu mẫu (phim hư cấu, 2 rạp, suất chiếu 7 ngày tới) và tạo tài khoản admin (`ADMIN_EMAIL`, mặc định `admin@example.com`).

**2. Frontend – chế độ phát triển** (cổng 5173, proxy `/api` sang backend)
```powershell
cd react-ui
npm install
npm run dev
```

**3. Frontend – bản build do chính backend phục vụ** (http://127.0.0.1:8000)
```powershell
cd react-ui
npm run build     # tsc + vite build + tự kiểm tra bảo mật (XSS, clickjacking)
```

## Xem Swagger API và dữ liệu SQL

**Swagger UI** (chỉ môi trường dev, cần internet để tải giao diện): chạy backend rồi mở http://127.0.0.1:8000/api/v1/docs. File OpenAPI thô: `/api/v1/openapi.json`. Nút "Try it out" dùng tốt cho request GET (đăng nhập ở web trước để có cookie); request ghi bị chặn bởi CSRF nên hãy thử qua giao diện web.

**Dữ liệu SQL**: dùng SQLite, file nằm ở `backend-python/cinema.db` (tạo khi chạy backend lần đầu). Cách xem:
- Cài **DB Browser for SQLite** (sqlitebrowser.org) → Open Database → chọn `cinema.db` → tab *Browse Data* để xem từng bảng, *Database Structure* để xem cấu trúc. Hoặc dùng tiện ích **SQLite Viewer** trong VS Code.
- Hoặc dòng lệnh, không cần cài thêm:

```powershell
cd backend-python
.\.venv\Scripts\python.exe -c "import sqlite3; c=sqlite3.connect('cinema.db'); [print(r[0]) for r in c.execute(\"select name from sqlite_master where type='table'\")]"
```

Các bảng chính: `users`, `membership_cards`, `movies`, `cinemas`, `rooms`, `showtimes`, `bookings`, `booking_seats`, `payments`. Nên **đóng DB Browser** (hoặc mở chế độ chỉ đọc) khi chạy backend để tránh khoá file.

## Kiểm tra
```powershell
cd backend-python ; .\.venv\Scripts\python.exe -m pytest
cd react-ui ; npm test ; npm run lint ; npm run build
```

## Bảo mật (xem `requirement/bao-mat/security.md`)
- **XSS**: dữ liệu luôn render bằng JSX (văn bản thuần); cấm `dangerouslySetInnerHTML`/`innerHTML`/`eval`…; CSP `script-src 'self'`; token ở cookie `HttpOnly`.
- **Clickjacking**: mọi phản hồi có `X-Frame-Options: DENY` + CSP `frame-ancestors 'none'` (backend, dev server, preview server, `_headers`), cộng lớp `frame-guard` dự phòng.
- `npm run build` **tự chạy** `react-ui/scripts/security-check.mjs`; thất bại thì build coi như không đạt.
