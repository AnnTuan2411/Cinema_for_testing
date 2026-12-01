# Requirement – Hệ thống đặt vé xem phim (CineBook)

Thư mục này là **nguồn sự thật duy nhất** về yêu cầu. Mỗi chức năng/module có **một file Markdown riêng**; không gộp chung. Các file được **chia vào thư mục con theo nhóm**; chỉ `CLAUDE.md`, `MEMORY.md` và `README.md` này nằm ở ngoài cùng.

```
requirement/
├─ CLAUDE.md          luật, quy tắc của thư mục này
├─ MEMORY.md          nhật ký mọi cập nhật (mới nhất ở trên cùng)
├─ README.md          mục lục (file này)
├─ tong-quan/         tổng quan, kiến trúc, công nghệ
├─ nguoi-dung/        tài khoản, hồ sơ, thẻ thành viên
├─ phim-va-rap/       phim, rạp & phòng chiếu, suất chiếu & sơ đồ ghế
├─ dat-ve/            đặt vé, thanh toán, mua không đăng nhập, combo bắp nước
├─ quan-tri/          trang quản trị
├─ giao-dien/         giao diện & chuyển động, đa ngôn ngữ
└─ bao-mat/           chống XSS, clickjacking, CSRF, tải ảnh
```

## Mục lục

### tong-quan/
| File | Nội dung | Backend (`backend-python/app/modules/…`) | Frontend (`react-ui/src/features/…`) |
|------|----------|------------------------------------------|---------------------------------------|
| [00-tong-quan.md](tong-quan/00-tong-quan.md) | Tổng quan, kiến trúc, công nghệ | – | – |

### nguoi-dung/
| File | Nội dung | Backend | Frontend |
|------|----------|---------|----------|
| [auth.md](nguoi-dung/auth.md) | Đăng ký / đăng nhập | `users`, `auth` | `auth` |
| [profile.md](nguoi-dung/profile.md) | Hồ sơ cá nhân, đổi mật khẩu, avatar | `users` | `profile` |
| [membership.md](nguoi-dung/membership.md) | Thẻ thành viên Đồng/Bạc/Vàng/Kim cương, giảm giá | `memberships` | `membership` |

### phim-va-rap/
| File | Nội dung | Backend | Frontend |
|------|----------|---------|----------|
| [movies.md](phim-va-rap/movies.md) | Phim, poster | `movies` | `movies` |
| [cinemas.md](phim-va-rap/cinemas.md) | Rạp & phòng chiếu | `cinemas` | (dùng trong `showtimes`) |
| [showtimes.md](phim-va-rap/showtimes.md) | Suất chiếu & sơ đồ ghế | `showtimes` | `showtimes` |

### dat-ve/
| File | Nội dung | Backend | Frontend |
|------|----------|---------|----------|
| [bookings.md](dat-ve/bookings.md) | Đặt vé, giữ ghế | `bookings` | `booking` |
| [payments.md](dat-ve/payments.md) | Thanh toán giả lập | `payments` | `payment` |
| [guest-checkout.md](dat-ve/guest-checkout.md) | Mua vé không cần đăng nhập, PIN, tra cứu, xác nhận tại rạp | `bookings`, `payments`, `auth`, `admin` | `booking`, `payment`, `showtimes`, `admin` |
| [concessions.md](dat-ve/concessions.md) | Combo bắp nước | `concessions`, `bookings` | `concessions`, `booking`, `admin` |
| [realtime.md](dat-ve/realtime.md) | Cập nhật thời gian thực qua SSE: sơ đồ ghế, admin, trạng thái đơn, vé của tôi | `realtime`, `bookings`, `payments` | `showtimes`, `booking`, `admin` |

### quan-tri/
| File | Nội dung | Backend | Frontend |
|------|----------|---------|----------|
| [admin.md](quan-tri/admin.md) | Trang quản trị: thống kê, CRUD, bảng (phân trang/tìm kiếm/sắp xếp), xác nhận vé | `admin` | `admin` |

### giao-dien/
| File | Nội dung | Backend | Frontend |
|------|----------|---------|----------|
| [ui-ux.md](giao-dien/ui-ux.md) | Giao diện, chuyển động (GSAP, Lenis, React Bits), lưới phim, dropdown/lịch/avatar | – | `components`, `app` |
| [i18n.md](giao-dien/i18n.md) | Đa ngôn ngữ Việt/Anh | – | `i18n` |

### bao-mat/
| File | Nội dung | Backend | Frontend |
|------|----------|---------|----------|
| [security.md](bao-mat/security.md) | Chống XSS, chống clickjacking, CSRF, tải ảnh | `core`, `middleware` | `security-check`, CSP |

## Quy ước
- Mã yêu cầu: `<MODULE>-<số>` (ví dụ `BKG-004`). Code và test nên trích dẫn mã này.
- Mức ưu tiên: **P0** bắt buộc, **P1** nên có, **P2** có thể để sau.
- Khi đổi yêu cầu: sửa file ở đây **trước**, rồi ghi vào `MEMORY.md` cùng thư mục.
- Liên kết giữa các file dùng **đường dẫn tương đối** (ví dụ `../bao-mat/security.md`).
