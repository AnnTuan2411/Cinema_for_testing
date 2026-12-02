# admin – Trang quản trị

Module backend: `admin` (gọi service của `movies`, `showtimes`, `bookings`). Frontend: `features/admin`. Toàn bộ yêu cầu `role=admin`.

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| ADM-001 | Thống kê: số phim, suất chiếu, vé đã bán, doanh thu | P0 |
| ADM-001a | Biểu đồ trên Tổng quan: doanh thu theo ngày (14 ngày gần nhất, đường + vùng tô, tooltip, bảng dữ liệu) và Top 5 phim bán chạy (thanh ngang). `GET /admin/stats` trả thêm `revenue_by_day[]` và `top_movies[]` | P0 |
| ADM-001b | Tổng quan hiển thị đúng, không tràn khung, từ 360px tới màn hình ≥ 2200px (lưới theo container query, chữ số co theo thẻ) | P0 |
| ADM-002 | CRUD phim | P0 |
| ADM-003 | CRUD suất chiếu (chọn phim, phòng, giờ, giá) | P0 |
| ADM-004 | Danh sách đặt vé toàn hệ thống | P1 |
| ADM-006 | Màn hình "Xác nhận vé" tại rạp (mã vé hoặc email + PIN → xác nhận vào rạp), xem [guest-checkout.md](../dat-ve/guest-checkout.md) | P0 |
| ADM-007 | Danh sách người dùng **chỉ xem**: họ tên, email, số điện thoại, ngày sinh, giới tính, vai trò, ngày tạo; có ô tìm kiếm. **Không** hiển thị mật khẩu/băm, **không** có thao tác sửa, xoá hay khoá. Không liệt kê tài khoản hệ thống `guest` | P0 |
| ADM-008 | Quản lý combo bắp nước (CRUD, ẩn/hiện), xem [concessions.md](../dat-ve/concessions.md) | P0 |
| ADM-009 | Trong form phim và form combo có ô **ảnh**: chọn ảnh (xem trước), đổi ảnh, xoá ảnh; lưu cùng lúc với thêm/sửa. Endpoint: `PUT/DELETE /admin/movies/{id}/poster`, `PUT/DELETE /admin/combos/{id}/image` | P0 |
| ADM-010 | Admin **không** đặt vé / mua combo được (BKG-008, CON-009) | P0 |
| ADM-011 | Mọi bảng admin (**Phim, Suất chiếu, Combo, Người dùng, Đặt vé**) có **phân trang**: mặc định **10 dòng/trang**, chọn được 5 / 10 / 15 / 20; hiện "Hiển thị a–b / tổng", nút Trước/Sau và số trang; đổi số dòng, tìm kiếm hoặc sắp xếp thì quay về trang 1; xoá bớt dòng làm trang hiện tại vượt quá thì tự lùi về trang cuối | P0 |
| ADM-012 | Có **ô tìm kiếm luôn nằm bên TRÁI nút "Thêm mới"** trong cùng thanh công cụ (trang không có nút thêm thì ô tìm kiếm nằm đầu thanh công cụ): Phim → tên phim/thể loại; Suất chiếu → tên phim, rạp, phòng; Combo → tên/mô tả; Người dùng → tên, email, SĐT; Đặt vé → mã vé, phim, tên/email khách. Tìm **không phân biệt hoa thường và dấu tiếng Việt** (gõ "phim" ra "Phìm", gõ "dem" ra "Đêm") | P0 |
| ADM-013 | **Sắp xếp theo từng cột** bằng cách bấm tiêu đề: **lần 1 tăng dần, lần 2 giảm dần, lần 3 về mặc định** (có mũi tên và `aria-sort`; ở mặc định không cột nào sáng). **Rời sang mục admin khác thì sắp xếp, tìm kiếm, trang về mặc định.** Tiêu đề cột **không ghi "(₫)"** (đơn vị đã nằm trong giá trị hiển thị); số sắp theo số, ngày theo thời gian, chữ theo bảng chữ cái tiếng Việt; ô trống luôn xuống cuối; cột thao tác không sắp xếp | P0 |
| ADM-014 | Bấm **Thêm mới / Sửa** thì trang **tự cuộn lên** tới form (chừa chỗ cho header cố định, mượt, tôn trọng `prefers-reduced-motion`) và đưa con trỏ vào ô đầu tiên; admin không phải tự cuộn | P0 |
| ADM-015 | **Nút trong bảng admin dùng icon**: Sửa = icon bút, Xoá = icon thùng rác (nút vuông, có `aria-label` + tooltip "Sửa"/"Xoá" để trình đọc màn hình và người dùng vẫn biết chức năng); nút **"Thêm mới +"** có icon dấu cộng sau chữ; **ô tìm kiếm có icon kính lúp** bên trái. Icon là SVG tĩnh trong mã nguồn (không thư viện, không inline style, tương thích CSP) | P1 |
| ADM-016 | **Admin bị chặn ngay ở giao diện** khỏi các trang đặt vé (`/booking/:id`), thanh toán (`/checkout/:id`), menu bắp nước (`/menu`) và Vé của tôi (`/tickets`): vào là tự chuyển về `/admin`; menu Menu và Vé của tôi cũng ẩn với admin. Khách và người dùng thường vẫn vào bình thường. Máy chủ vẫn là lớp chặn thật (403 `admin_cannot_book`) | P0 |
| ADM-017 | **Ô nội dung/mô tả** (mô tả combo, nội dung phim) dài **8–200** ký tự sau khi làm sạch; mô tả combo được để trống. Ô ngắn khác giữ như cũ (tên phim ≤ 200, tên combo ≤ 80) — chưa nằm trong quy tắc 8–20. Kiểm tra ở form (thông báo rõ) và ở server | P0 |
| ADM-005 | Người không phải admin: API trả 403, giao diện chuyển hướng | P0 |

## Quyết định: không khoá nick
Chủ dự án yêu cầu admin chỉ **xem** danh sách người dùng; chức năng khoá tài khoản **không làm** (đã cân nhắc rồi bỏ, 2026-11-25).

## Quy tắc
- Nội dung nhập trong form (tên phim, mô tả) lưu nguyên văn và luôn hiển thị dạng văn bản thuần.
- Xoá phim còn suất → 409; xoá suất đã có đơn → 409 `showtime_has_bookings`.
- Tài khoản admin đầu tiên tạo bởi seed, mật khẩu lấy từ `ADMIN_PASSWORD` hoặc sinh ngẫu nhiên và in ra một lần.

## API (`/api/v1/admin`)
| Method | Đường dẫn |
|--------|-----------|
| GET | `/stats` |
| POST / PUT / DELETE | `/movies`, `/movies/{id}` |
| POST / PUT / DELETE | `/showtimes`, `/showtimes/{id}` |
| GET | `/bookings` |
