# Bản đồ hệ thống — CineBook

## 1. Bối cảnh khảo sát
| Mục | Giá trị |
|---|---|
| Ngày | 02-12-2026 |
| Mode · mặt | **UI** · **Web** |
| Role đã dùng | **Guest** · **User** (tài khoản test trong `.env`) · **Admin** (tài khoản test trong `.env`) — cả ba đã khảo sát, chỉ đọc |
| URL | trong `.env` (`BASE_URL`) |
| Công cụ | Trình duyệt tích hợp của app + gọi API đọc công khai (GET). Không tạo/sửa/xoá dữ liệu |
| Môi trường dùng chung | ❌ Không — local, một mình user dùng (xác nhận 02-12-2026). Lần khảo sát này vẫn chỉ đọc; các lần recon sau được phép tạo dữ liệu test |
| Tầng network | Quan sát được: API `/api/v1/*` (proxy cùng origin) |
| Nguồn route ẩn | Đọc file định tuyến frontend `src/app/router.tsx` (nguồn mã, **không** phải UI đã xác minh) |

## 2. Sơ đồ điều hướng
```
Header: Trang chủ /  · Phim /movies · Bắp nước /menu · Tra cứu vé /lookup · VI|EN · Đăng nhập /login · Đăng ký /register
/                         Trang chủ (hero, Đang chiếu, Sắp chiếu, "Ba bước tới ghế")
/movies                   Danh sách phim (tìm · lọc thể loại · lọc Đang chiếu/Sắp chiếu)
/movies/:movieId          Chi tiết phim + chọn suất chiếu theo ngày
/booking/:showtimeId      Chọn ghế   ← vào được khi là Guest (xem 6 · F-01)
/checkout/:bookingId      Thanh toán ← Guest mở thì treo "Đang tải…"
/menu                     Menu bắp nước (chỉ xem; chọn kèm khi đặt vé)
/lookup                   Tra cứu vé (mã vé + email + PIN 6 số)
/login · /register        Đăng nhập · Đăng ký (họ tên, email, mật khẩu)
/tickets                  Vé của tôi (User) — danh sách vé + trạng thái Đã thanh toán / Hết hạn / Đã huỷ. Guest → /login
/profile                  Hồ sơ (User, Admin) — ảnh đại diện, thông tin cá nhân, đổi mật khẩu, thẻ thành viên (hạng Đồng/Bạc/Vàng/Kim cương). Guest → /login
/admin                    Quản trị — Tổng quan (số phim, suất, đơn, vé, doanh thu, biểu đồ 14 ngày, phim bán chạy). Guest → /login · User → về /
/admin/movies             Phim (tìm, sắp xếp, phân trang, Thêm mới)
/admin/showtimes          Suất chiếu (140 suất; tìm, sắp xếp, phân trang, Thêm mới)
/admin/combos             Combo (6 mục; Loại, Giá, Trạng thái; Thêm mới)
/admin/users              Người dùng — CHỈ XEM (3 tài khoản; không sửa/xoá/khoá)
/admin/checkin            Xác nhận vé tại rạp (mã vé / email khách + PIN)
/admin/bookings           Đặt vé (9 đơn, gồm đơn của khách không đăng nhập)
*                         404 "Trang không tồn tại"
Menu theo role: Guest = Trang chủ·Phim·Bắp nước·Tra cứu vé·Đăng nhập·Đăng ký · User = Trang chủ·Phim·Bắp nước·Vé của tôi·Hồ sơ·Đăng xuất · Admin = Trang chủ·Phim·Hồ sơ·Quản trị·Đăng xuất (không còn Bắp nước, Tra cứu vé, Vé của tôi)
```

## 3. Bảng module
| Module | Bí danh | Prefix | Nền tảng | Route | Loại màn hình | Trạng thái | Risk | Ước REQ |
|---|---|---|---|---|---|---|---|---|
| Trang chủ | Home | `HOME` | Web | `/` | Landing | ✅ thấy (Guest) | 🟢 | 5–8 |
| Phim | Movies · Admin Movies | `MOVIE` | Web | `/movies`, `/movies/:id`, `/admin/movies` | Danh sách + chi tiết; bảng quản trị (Thêm mới) | Guest ✅ · Admin ✅ thấy | 🟡 | 18–28 |
| Rạp & suất chiếu | Cinemas · Showtimes | `SHOW` | Web | picker trong `/movies/:id`, `/admin/showtimes` | Picker; bảng quản trị 140 suất | Guest ✅ · Admin ✅ thấy | 🔴 | 18–28 |
| Chọn ghế & đặt vé | Booking · Admin Bookings | `BOOK` | Web | `/booking/:showtimeId`, `/admin/bookings` | Sơ đồ ghế realtime, giữ ghế 8 phút; bảng đơn | Guest ✅ (mở, chưa thao tác) · Admin ✅ thấy | 🔴 | 28–38 |
| Thanh toán | Checkout | `PAY` | Web | `/checkout/:bookingId` | Form thanh toán | ⬜ cần luồng đặt vé | 🔴 | 15–20 |
| Bắp nước | Menu · Combos | `CONC` | Web | `/menu`, `/admin/combos` | Danh sách; bảng quản trị (Loại, Giá, Trạng thái) | Guest ✅ · Admin ✅ thấy | 🟡 | 10–14 |
| Tra cứu vé | Lookup | `LOOKUP` | Web | `/lookup` | Form 3 trường | ✅ thấy (chưa gửi form) | 🟡 | 6–10 |
| Đăng nhập · Đăng ký | Auth | `AUTH` | Web | `/login`, `/register` | Form | ✅ thấy (chưa đăng nhập) | 🔴 | 12–18 |
| Vé của tôi · Hồ sơ · Thẻ thành viên | MyBookings · Profile | `PROF` | Web | `/tickets`, `/profile` | Danh sách + form + đổi mật khẩu + thẻ hạng | User ✅ thấy | 🔴 | 20–30 |
| Admin — Tổng quan | Dashboard | `DASH` | Web | `/admin` | Dashboard | Admin ✅ thấy | 🟡 | 5–10 |
| Admin — Người dùng | Users | `USER` | Web | `/admin/users` | Danh sách chỉ xem | Admin ✅ thấy | 🟡 | 6–10 |
| Admin — Xác nhận vé | Check-in | `CHKIN` | Web | `/admin/checkin` | Form mã vé / email + PIN | Admin ✅ thấy (chưa gửi form) | 🔴 | 6–10 |

Tổng: **12 module / 12 prefix**. Chưa tách file (`modules/`) vì 7/12 module chưa thấy UI thật; tách khi chốt bản đồ sau khi có Admin/User.

## 4. Thực thể & phụ thuộc (từ API)
`Cinema(id,name,city,address) 1—n Room(id,name,seat_rows,seat_cols)`; `Movie(status: now_showing|coming_soon, release_date, rating, độ tuổi P/T16/T18)`; `Showtime(movie, room, cinema, starts_at, price_vnd)`; `Seat(code, kind, status, price_vnd)`; `Booking` → `Payment`; `Combo`.
Phụ thuộc: `SHOW` cần `MOVIE` + rạp/phòng; `BOOK` cần `SHOW`; `PAY` cần `BOOK`; `LOOKUP`/`PROF` cần `BOOK`; `CONC` đi kèm `BOOK`. Dữ liệu rạp: 2 rạp (Sài Gòn: 2 phòng 8×15 và 6×15; Hà Nội: 2 phòng).
API công khai đã gọi (GET): `/auth/me` (401 khi khách) · `/movies` · `/movies/{id}` · `/movies/{id}/poster` · `/showtimes?movie_id=` · `/showtimes/{id}` · `/showtimes/{id}/seats` · `/cinemas`.

## 5. Phân quyền sơ bộ
| Route | Guest | User | Admin |
|---|---|---|---|
| `/`, `/movies`, `/movies/:id` | ✅ | ✅ | ✅ |
| `/menu`, `/lookup` | ✅ | `/lookup` ✅ vào được (khỏi menu) · `/menu` ✅ | ⚠️ menu ẩn, chưa thử URL |
| `/login`, `/register` | ✅ | ⚠️ chưa thử khi đã đăng nhập | ⚠️ chưa thử |
| `/booking/:id` | ✅ vào được | ⚠️ chưa thử | ⚠️ chưa thử |
| `/tickets` | ❌ → /login | ✅ | ⚠️ menu ẩn, chưa thử URL |
| `/profile` | ❌ → /login | ✅ | ✅ (menu có) |
| `/admin/*` | ❌ → /login | ❌ → `/` (đã thử `/admin`; 6 trang con chưa thử) | ✅ cả 7 trang |

## 6. Phát hiện cần theo dõi (chưa phải REQ)
| Mã | Phát hiện | Mức |
|---|---|---|
| F-01 | Guest mở `/booking/1` thấy sơ đồ ghế của suất chiếu **đã qua** (25-11-2026, hôm nay 02-12-2026) dù danh sách suất của phim đó trống → nghi cho phép đặt suất đã qua bằng URL. **Chưa thao tác thử** (tránh giữ ghế thật) | 🟡 Nghi lỗi |
| F-02 | `/checkout/1` với Guest treo "Đang tải…", chưa thấy thông báo lỗi/chuyển hướng | 🟡 |
| F-03 | Không phim nào có suất chiếu tương lai (API trả 0 suất cho phim 1–6; Admin có 140 suất, trang đầu bắt đầu từ 25-11) → luồng đặt vé chưa chạy được qua UI. Cần Admin tạo suất mới (chờ user đồng ý, môi trường có thể dùng chung) | ⚠️ Dữ liệu |
| F-04 | Admin → Người dùng ghi rõ "Chỉ xem: không thể sửa, xoá hay khoá" — là quyết định thiết kế hay thiếu tính năng? | 🟡 Cần PO |
| F-05 | Admin → Tổng quan: 5 đơn đã thanh toán, doanh thu 395.000 ₫ **khớp** với Admin → Đặt vé (5 đơn Đã thanh toán, tổng 395.000 ₫) | ✅ Nhất quán |
| F-06 | Vé 28/11 mã đầu "Hết hạn" còn mã kia "Đã thanh toán" dù cùng suất — quy tắc hết hạn của đơn chưa rõ (hết hạn giữ ghế 8 phút hay hết hạn vé?) | 🟡 Cần xác minh |
| F-07 | Thẻ thành viên 4 hạng giảm giá vé 0/3/5/8 % theo tổng chi tiêu (mốc 1 / 3 / 8 triệu) — tính năng lớn nằm trong `/profile`, ảnh hưởng `BOOK`/`PAY` | 🔴 Risk |
| F-08 | Có đơn đặt vé của khách không đăng nhập (email + PIN) → luồng Guest checkout là có thật | ℹ️ |

## 7. Vùng chưa xác minh & thứ tự đề xuất
Chưa xác minh: luồng giữ ghế · thanh toán · vé điện tử (không có suất tương lai — F-03), hộp thoại chọn Guest/đăng nhập khi đặt vé (`GuestChoiceDialog`), form thêm/sửa của Admin (không bấm Thêm mới/Sửa/Xoá vì chỉ đọc), tra cứu vé với dữ liệu thật, tiếng Anh (EN), responsive, URL `/admin/*` với User ngoài `/admin`, `/booking/:id` với User/Admin. Ảnh evidence đã có ở mục 9.
Thứ tự đề xuất: `AUTH` → `MOVIE` → `SHOW` (Admin tạo suất tương lai mở khoá luồng sau) → `BOOK` → `PAY` → `CONC` → `LOOKUP` → `PROF` → `CHKIN` → `USER` → `DASH` → `HOME`.

## 8. Bổ sung từ ảnh chụp
- Trang chọn ghế `/booking/:id` có sẵn mục **Thêm bắp nước** (6 combo, chọn số lượng) và khung **Tóm tắt** (ghế, tổng cộng, "Tối đa 8 ghế mỗi đơn", nút *Giữ ghế và thanh toán*). Khách thấy dòng "đặt vé với tư cách khách — đăng nhập để lưu vé vào tài khoản". → `CONC` có luồng chọn kèm vé, không chỉ trang `/menu`.
- Sơ đồ ghế phân 5 trạng thái: Còn trống · VIP (hàng G, H) · Đang chọn · Đang được giữ · Đã bán. Giá ghế khác giá suất (ghế thường 65.000 ₫ khi suất 70.000 ₫ — cần làm rõ cách tính giá).
- Ghi chú giảm giá: giảm giá thành viên chỉ áp dụng cho tiền vé, không áp dụng cho bắp nước.
- Footer ghi *"Dự án demo – thanh toán chỉ là giả lập"* → `PAY` là cổng thanh toán giả lập.
- Hồ sơ: số điện thoại để trống được; ảnh đại diện PNG/JPEG/WebP ≤ 2 MB, cắt vuông và nén lại; mật khẩu mới 8–72 ký tự.

## 9. Evidence (`_discovery/evidence/`, viewport 1600 px, full-page, tài khoản test)
| Module | Ảnh | Role |
|---|---|---|
| `HOME` | `home_overview_fullpage.png` | Guest |
| `MOVIE` | `movie_list_overview_fullpage.png` · `movie_detail_overview_fullpage.png` · `movie_admin_overview_fullpage.png` | Guest · Guest · Admin |
| `SHOW` | `show_admin_overview_fullpage.png` | Admin |
| `BOOK` | `book_seat_guest_overview_fullpage.png` · `book_admin_overview_fullpage.png` | Guest · Admin |
| `PAY` | — chưa có: `/checkout` chỉ mở được sau khi giữ ghế (F-02, F-03) | — |
| `CONC` | `conc_menu_overview_fullpage.png` · `conc_admin_overview_fullpage.png` | Guest · Admin |
| `LOOKUP` | `lookup_overview_fullpage.png` | Guest |
| `AUTH` | `auth_login_overview_fullpage.png` · `auth_register_overview_fullpage.png` | Guest |
| `PROF` | `prof_tickets_overview_fullpage.png` · `prof_profile_overview_fullpage.png` | User |
| `DASH` · `USER` · `CHKIN` | `dash_…` · `user_admin_…` · `chkin_overview_fullpage.png` | Admin |

🔒 Ảnh `prof_*` và `book_admin_*` / `user_admin_*` chứa email, mã vé của **tài khoản test local** — chấp nhận được; nếu mang repo ra ngoài thì xoá/che trước.

## 10. Nhật ký khám phá
| Ngày | Mode · mặt | Nguồn | Ghi chú |
|---|---|---|---|
| 02-12-2026 | UI · Web | Guest | Lần đầu, phần khách |
| 02-12-2026 | UI · Web | User + Admin | Bổ sung sau khi user cho phép đọc `.env`; chỉ đọc, không tạo/sửa dữ liệu |
| 02-12-2026 | UI · Web | Evidence | Chụp 17 ảnh full-page bằng Chrome headless (script tạm, đăng nhập qua API đăng nhập của app); đã mở lại 3 ảnh kiểm tra |
| 02-12-2026 | UI · Web | Recon `AUTH` | Đúng bản đồ. Bổ sung: `/login` `/register` vẫn mở được khi đã đăng nhập; email `.test` bị server từ chối; đã tạo 1 tài khoản test (khác dòng "chỉ đọc" phía trên) |
