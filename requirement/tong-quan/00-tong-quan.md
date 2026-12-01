# 00 – Tổng quan

## Mục tiêu
Website đặt vé xem phim: người dùng xem phim đang chiếu/sắp chiếu, chọn suất, chọn ghế, giữ ghế tạm thời, thanh toán (giả lập) và nhận vé điện tử. Quản trị viên quản lý phim và suất chiếu.

## Công nghệ (đã chốt với chủ dự án)
| Tầng | Lựa chọn |
|------|----------|
| Backend | Python 3.12, **FastAPI**, SQLAlchemy 2, Pydantic v2 |
| CSDL | **SQLite** (đổi sang PostgreSQL bằng `DATABASE_URL`) |
| Frontend | React + **Vite + TypeScript**, React Router, TanStack Query |
| Chuyển động | **GSAP**, **Lenis** (smooth scroll), **React Bits** (component) |
| Ngôn ngữ UI | Mặc định tiếng Việt, chuyển được sang tiếng Anh |
| Phong cách | Tối điện ảnh |
| Poster | Placeholder tự sinh từ `poster_hue` (không dùng ảnh/URL ngoài) |

## Vai trò
- **Khách**: xem phim, suất chiếu.
- **Người dùng** (`user`): đặt vé, thanh toán, xem vé của mình.
- **Quản trị** (`admin`): thêm/sửa/xoá phim và suất chiếu, xem đặt vé & thống kê.

## Luồng chính
`Xem phim → Chọn suất → Chọn ghế (giữ 8 phút) → Thanh toán giả lập → Vé điện tử`

## Ngoài phạm vi bản đầu
Cổng thanh toán thật, hoàn vé, quản lý rạp/phòng bằng giao diện, gửi email/SMS, khuyến mãi, bắp nước.

## Cấu trúc thư mục
```
Web_Demo/
├─ requirement/      # tài liệu yêu cầu (Markdown, mỗi module một file, chia thư mục con theo nhóm;
│                    #   CLAUDE.md + MEMORY.md + README.md ở ngoài cùng)
├─ backend-python/   # FastAPI, chia module trong app/modules
└─ react-ui/         # Vite + React + TS, chia theo feature
```
Mỗi thư mục lớn có `CLAUDE.md` (luật, quy tắc) và `MEMORY.md` (nhật ký cập nhật).
