# guest-checkout – Mua vé không cần đăng nhập

Phối hợp các module `bookings`, `payments`, `auth` (cookie khách), `admin` (xác nhận tại rạp). Frontend: `features/booking`, `features/payment`, `features/showtimes`, `features/admin`.

## Luồng
`Bấm khung giờ → popup (Đăng nhập | Tiếp tục không cần đăng nhập) → chọn ghế → giữ ghế → Thanh toán → popup nhập Email + PIN → vé điện tử`
Đến rạp: đưa **mã vé + PIN** (hoặc **email + PIN**) cho nhân viên; nhân viên xác nhận trong trang quản trị.

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| GST-001 | Khi bấm khung giờ mà chưa đăng nhập: hiện dialog với 2 lựa chọn "Đăng nhập" và "Tiếp tục không cần đăng nhập". Đã đăng nhập thì vào thẳng chọn ghế | P0 |
| GST-002 | Khách giữ ghế không cần tài khoản (`POST /bookings` chấp nhận request không đăng nhập) | P0 |
| GST-003 | Quyền truy cập đơn của khách nằm trong cookie `HttpOnly` ký JWT (danh sách id đơn, tối đa 10, sống 2 giờ); không trả token trong body | P0 |
| GST-004 | Khi bấm thanh toán với đơn khách: dialog nhập Email + PIN (6 chữ số, nhập lại để xác nhận). Thiếu thông tin → 422 `guest_details_required` | P0 |
| GST-005 | PIN băm bcrypt, không lưu/ghi log bản rõ; email lưu chữ thường | P0 |
| GST-006 | Trang "Tra cứu vé": nhập mã vé + email + PIN → xem vé. Sai bất kỳ thông tin nào → cùng lỗi `ticket_not_found` | P0 |
| GST-007 | Khoá tra cứu sau 5 lần sai PIN (mã vé + email đúng) → 429 `ticket_locked` | P0 |
| GST-008 | Admin "Xác nhận vé": nhập mã vé hoặc email + PIN → hiện vé hợp lệ; nút "Xác nhận vào rạp" đánh dấu `checked_in_at` | P0 |
| GST-009 | Vé đã xác nhận không xác nhận lại được (409 `already_checked_in`); chỉ vé `paid` mới xác nhận được (409 `ticket_not_paid`) | P0 |
| GST-010 | Giao diện nhắc khách lưu mã vé + PIN sau khi thanh toán; không gửi email (chưa có dịch vụ thư) | P1 |

## Quy tắc
- Đơn của khách có `is_guest = true`; gắn với một tài khoản hệ thống `guest` (không đăng nhập được) chỉ để thoả khoá ngoại.
- Khách chỉ xem/huỷ/thanh toán đơn có id nằm trong cookie của mình; đơn người khác → 404.
- Người dùng đã đăng nhập đặt vé như cũ (không cần PIN).
- Vé của tài khoản đăng nhập được admin xác nhận chỉ bằng mã vé (không có PIN).
- PIN là mã xác nhận tại rạp, **không phải** mật khẩu tài khoản.

## API (`/api/v1`)
| Method | Đường dẫn | Ghi chú |
|--------|-----------|---------|
| POST | `/bookings` | Đăng nhập hoặc không; khách nhận cookie `cinema_guest` |
| POST | `/payments` | Thêm `email`, `pin` bắt buộc với đơn khách |
| POST | `/bookings/lookup` | `{ ticket_code, email, pin }` → `BookingOut` |
| POST | `/admin/tickets/verify` | `{ ticket_code? , email?, pin? }` → danh sách vé hợp lệ |
| POST | `/admin/tickets/{id}/check-in` | Đánh dấu đã vào rạp |

## Tiêu chí chấp nhận
- Hai trình duyệt khác nhau: người thứ hai không đọc/thanh toán được đơn của người thứ nhất.
- Sai PIN 5 lần → khoá; đúng PIN sau đó vẫn bị 429.
- Check-in lần hai trả 409.
