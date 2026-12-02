# Danh mục Requirements — CineBook (website đặt vé xem phim)

| Thuộc tính | Giá trị |
|---|---|
| Hệ thống | CineBook — đặt vé xem phim trực tuyến (React + API `/api/v1`) |
| Tiền tố TC ID | `CB_<MODULE>_TC_<nnn>` — **đã chốt** 02-12-2026 (VD `CB_BOOK_TC_001`). Prefix 12 module bên dưới cũng **đã chốt, bất biến** |
| Môi trường dùng chung | ❌ **Không** — chạy local trên máy user, một mình user dùng (user xác nhận 02-12-2026). Được tạo/sửa/xoá dữ liệu test; vẫn nên đặt tên dữ liệu tự tạo theo mẫu `auto_…` để dọn dễ |
| URL / tài khoản | Trong `.env` (không ghi vào docs): 1 Admin, 2 User (`USER1`, `USER2`) |
| Mặt đã khám phá | Web — Guest, User, Admin (chỉ đọc) — 02-12-2026 |
| **Năng lực kiểm thử của QA** | Chốt 02-12-2026 — dùng cho nhánh Vòng 3 của mọi bộ TC:<br>• Gọi API: ✅ đã đo (GET công khai + đăng nhập qua `/api/v1/auth/login` trong trình duyệt)<br>• DevTools trình duyệt: ✅<br>• Truy vấn CSDL · xem log server · kiểm tầng tích hợp: ⚠️ user tự code và chạy local nên suy ra có quyền, **chưa kiểm chứng** (chưa biết loại CSDL, đường dẫn log) — hỏi lại khi recon module đầu tiên cần |

## Danh mục module

> Prefix là **đề xuất**, chưa chốt qua checkpoint (Admin/User chưa khảo sát). Chưa có REQ nào được cấp.

| Module | Prefix | Nền tảng | Trạng thái recon | Mức phủ tài liệu | Tài liệu | REQ đã dùng | Mã kế tiếp | AMB treo | Cập nhật |
|---|---|---|---|---|---|---|---|---|---|
| Trang chủ | `HOME` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-HOME-01` | — | 02-12-2026 |
| Phim | `MOVIE` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-MOVIE-01` | — | 02-12-2026 |
| Rạp & suất chiếu | `SHOW` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-SHOW-01` | — | 02-12-2026 |
| Chọn ghế & đặt vé | `BOOK` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-BOOK-01` | — | 02-12-2026 |
| Thanh toán | `PAY` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-PAY-01` | — | 02-12-2026 |
| Bắp nước | `CONC` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-CONC-01` | — | 02-12-2026 |
| Tra cứu vé | `LOOKUP` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-LOOKUP-01` | — | 02-12-2026 |
| Đăng nhập · Đăng ký | `AUTH` | Web ✅ | ✅ Đã có tài liệu | ⬜ Trắng (không có tài liệu nguồn, sinh từ UI) | [auth/REQUIREMENTS_AUTH_SUMMARY.md](auth/REQUIREMENTS_AUTH_SUMMARY.md) | `REQ-AUTH-01→44` (4 Story; 🟢29 · 🟡11 · 🔴1 · ⚪3) | `REQ-AUTH-45` | 1 ❓ (AMB-AUTH-22; 14, 16 ⏭️ bỏ qua) | 02-12-2026 |
| Vé của tôi · Hồ sơ · Thẻ thành viên | `PROF` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-PROF-01` | — | 02-12-2026 |
| Admin — Tổng quan | `DASH` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-DASH-01` | — | 02-12-2026 |
| Admin — Người dùng | `USER` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-USER-01` | — | 02-12-2026 |
| Admin — Xác nhận vé | `CHKIN` | Web ⬜ | ⬜ Chưa khảo sát | ⬜ Trắng | — | — | `REQ-CHKIN-01` | — | 02-12-2026 |

## Quy tắc xuyên module đã chốt, chưa có REQ

Ticket `AUTH-VAL-20261202` (nhận 02-12-2026) — **áp khi recon module tương ứng**, ghi vào REQ của module đó:

| Quy tắc | Module | Trạng thái |
|---|---|---|
| Email, mật khẩu, họ tên: 8–20 ký tự, áp cho đổi mật khẩu, hồ sơ, email khách ở bước thanh toán | `PROF` · `PAY` | Chưa có REQ (phần đăng ký đã vào `REQ-AUTH-25, 26, 35, 43`) |
| Nội dung phim: 8–200 ký tự | `MOVIE` | Chưa có REQ |
| Mô tả combo: 8–200 ký tự, vẫn được để trống | `CONC` | Chưa có REQ |
| Họ tên ở hồ sơ theo cùng quy tắc ký tự với đăng ký (chữ cái Unicode, khoảng trắng, `'`, `-`; gộp khoảng trắng) | `PROF` | Chưa có REQ |

Admin Phim / Suất chiếu / Combo / Đặt vé **không** có prefix riêng: ghép vào `MOVIE` / `SHOW` / `CONC` / `BOOK` (một nghiệp vụ một prefix, tầng `web/` chứa cả giao diện Admin).

## Nhật ký danh mục
| Ngày | Thay đổi |
|---|---|
| 02-12-2026 | Khởi tạo từ `/discover-system` mode UI (Guest + User + Admin). Chưa cấp mã REQ. |
| 02-12-2026 | User chốt: prefix 12 module + tiền tố TC ID `CB_`; môi trường local riêng; có thêm tài khoản `USER2` trong `.env` |
| 02-12-2026 | Recon module `AUTH` (web): 41 REQ, 13 AMB, 5 RISK. Đối chiếu danh mục: khớp thư mục thực tế |
| 02-12-2026 | `AUTH` delta ticket `AUTH-AMB-20261202`: +REQ-AUTH-42, sửa 5 REQ, Deprecated REQ-AUTH-17; AMB-AUTH-01→16 (13 đã xác nhận/bỏ qua, 3 mới treo); mã kế tiếp `REQ-AUTH-43` |
| 02-12-2026 | `AUTH` delta `AUTH-AMB-20261202-2`: AMB-AUTH-14, 16 ⏭️; AMB-AUTH-15 ✅ — không còn AMB ❓ treo |
| 02-12-2026 | `AUTH` delta `AUTH-VAL-20261202` (validation đăng nhập/đăng ký): sửa REQ-AUTH-25, 26, 27, 28, 29, 30, 35; +REQ-AUTH-43; AMB-AUTH-03 bị thay thế; mới AMB-AUTH-17→19, RISK-AUTH-07; mã kế tiếp `REQ-AUTH-44`. Quy tắc độ dài cho `PROF` / `PAY` / `MOVIE` / `CONC` ghi ở mục "Quy tắc xuyên module" |
| 02-12-2026 | `AUTH` delta `AUTH-VAL-20261202` (trả lời AMB): AMB-AUTH-17 ✅ — 8–20 ký tự **áp cả form Đăng nhập** → +REQ-AUTH-44; AMB-AUTH-18, 19 ✅ theo Assumption tạm; mới AMB-AUTH-20 (cách từ chối khi đăng nhập ngoài 8–20), RISK-AUTH-08; mã kế tiếp `REQ-AUTH-45` |
| 02-12-2026 | `AUTH` delta `AUTH-VAL-20261202` (trả lời AMB-AUTH-20): thông báo riêng `Email phải từ 8 đến 20 ký tự.` / `Mật khẩu phải từ 8 đến 20 ký tự.` ở form đăng nhập → sửa REQ-AUTH-44, REQ-AUTH-39; AMB-AUTH-20 ✅; mới AMB-AUTH-21; mã kế tiếp `AMB-AUTH-22` |
| 02-12-2026 | `AUTH` delta `AUTH-VAL-20261202` (trả lời AMB-AUTH-21a): cả hai ô cùng sai → chỉ hiện thông báo ô Email; sửa REQ-AUTH-44; AMB-AUTH-21 còn ❓ ở (b–e) |
| 02-12-2026 | `AUTH` delta `AUTH-VAL-20261202` (trả lời AMB-AUTH-21b): thông báo độ dài đăng nhập có bản EN dịch tương tự; AMB-AUTH-21 còn ❓ ở (c–e) |
| 02-12-2026 | `AUTH` delta `AUTH-VAL-20261202` (trả lời AMB-AUTH-21c–e): đăng ký cũng hiện thông báo riêng từng ô (Họ tên → Email → Mật khẩu; định dạng trước, độ dài sau) → sửa REQ-AUTH-39; AMB-AUTH-21 ✅; mới AMB-AUTH-22 (nguyên văn thông báo còn thiếu); mã kế tiếp `AMB-AUTH-23` |
