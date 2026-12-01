# bookings – Đặt vé & giữ ghế

Module backend: `bookings`. Frontend: `features/booking` (chọn ghế, vé của tôi).

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| BKG-001 | Chọn tối đa 8 ghế trong một suất và tạo đơn `pending` | P0 |
| BKG-002 | Ghế được **giữ 8 phút** (`expires_at`); hết hạn → đơn `expired`, ghế được nhả | P0 |
| BKG-003 | Hai người không thể giữ/mua cùng một ghế (ràng buộc duy nhất `showtime_id + seat_code`) → 409 `seat_taken` | P0 |
| BKG-004 | Người dùng huỷ đơn `pending` của mình; ghế được nhả | P0 |
| BKG-005 | Danh sách vé của tôi, mỗi vé có `ticket_code` | P0 |
| BKG-006 | Giao diện đếm ngược thời gian giữ ghế | P1 |
| BKG-008 | **Quản trị viên/nhân viên không được đặt vé** (và do đó không mua được combo bắp nước): `POST /bookings` từ tài khoản không phải `role=user` trả 403 `admin_cannot_book`. Giao diện vô hiệu nút giữ ghế và hiện thông báo | P0 |
| BKG-007 | Không đặt suất đã bắt đầu | P0 |

> Cập nhật: `POST /bookings` chấp nhận cả khách chưa đăng nhập (xem [guest-checkout.md](guest-checkout.md)). Đơn khách có `is_guest`, `checked_in_at`; truy cập qua cookie `cinema_guest`.

> Cập nhật: đơn có `subtotal_vnd`, `discount_percent`, `discount_vnd`; `total_vnd` = tạm tính − giảm giá thành viên (xem [membership.md](../nguoi-dung/membership.md)).

## Trạng thái đơn
`pending → paid` (qua [payments](payments.md)) · `pending → cancelled` · `pending → expired`

## Quy tắc
- `total_vnd` = tổng giá từng ghế (VIP ×1.25 từ giá thường; hàng A–C rẻ hơn 5.000đ so với giá thường), tính ở **server**, không tin giá từ client.
- Mã ghế phải tồn tại trong phòng, không trùng nhau trong một đơn (422 `invalid_seat`).
- Chỉ chủ đơn mới xem/huỷ đơn (người khác nhận 404).
- `ticket_code`: 10 ký tự ngẫu nhiên, duy nhất.

## API (`/api/v1`, yêu cầu đăng nhập)
| Method | Đường dẫn | Mô tả |
|--------|-----------|-------|
| POST | `/bookings` | Body `{ showtime_id, seat_codes[] }` → 201 `BookingOut` |
| GET | `/bookings/me` | Đơn của tôi |
| GET | `/bookings/{id}` | Chi tiết |
| POST | `/bookings/{id}/cancel` | Huỷ đơn `pending` |

## Tiêu chí chấp nhận
- Hai request đồng thời cùng ghế: một thành công, một 409.
- Đơn quá hạn không thể thanh toán (409 `booking_expired`).
