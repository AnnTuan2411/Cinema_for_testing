# Thời gian thực (realtime)

Cập nhật màn hình ngay khi dữ liệu đổi, không cần tải lại trang. Dùng **Server-Sent Events (SSE)**: một chiều server → trình duyệt, đi qua HTTP thường, dùng cookie phiên có sẵn, tự nối lại khi mất kết nối. Phù hợp trang dùng cá nhân (một tiến trình); nhiều tiến trình/máy chủ cần thêm Redis pub/sub.

| Mã | Yêu cầu | Ưu tiên |
|---|---|---|
| RT-001 | **Sơ đồ ghế** tự cập nhật khi có người giữ, mua, huỷ hoặc **hết hạn giữ** ghế của suất đang xem (kênh `GET /stream/showtimes/{id}/seats`, công khai) | P0 |
| RT-002 | **Trang quản trị** (Tổng quan, Đặt vé, …) tự cập nhật khi có đơn mới, thanh toán, huỷ, hết hạn, check-in (kênh `GET /stream/admin`, chỉ admin) | P0 |
| RT-003 | **Trang thanh toán** thấy ngay trạng thái đơn đổi (hết hạn, đã thanh toán, đã huỷ) (kênh `GET /stream/bookings/{id}`, chỉ chủ đơn: tài khoản hoặc khách có cookie) | P0 |
| RT-004 | **Vé của tôi** tự cập nhật khi một đơn của mình đổi trạng thái (kênh `GET /stream/me`, cần đăng nhập) | P1 |
| RT-005 | Hết hạn giữ ghế được xử lý **đúng lúc** bởi vòng quét nền (5 giây/lần), không đợi có người mở trang; ghế được nhả và sự kiện được phát | P0 |
| RT-006 | Sự kiện chỉ là **tín hiệu "có thay đổi"**, không chứa dữ liệu; client tải lại bằng API thường (đã kiểm tra quyền) nên kênh không thể làm lộ dữ liệu | P0 |
| RT-007 | Mỗi kênh kiểm tra quyền **lúc mở**: admin → 401/403, đơn của người khác hoặc không tồn tại → 404 (không lộ sự tồn tại), suất không tồn tại → 404 | P0 |
| RT-008 | Mỗi lần kết nối (kể cả nối lại) server gửi `ready`; client bỏ qua lần đầu và **tải lại dữ liệu ở các lần sau** để bù thay đổi đã lỡ khi mất kết nối. Giữ kết nối bằng dòng `: ping` mỗi 20 giây | P1 |
| RT-009 | Có đường dự phòng: sơ đồ ghế vẫn tự tải lại mỗi 60 giây nếu kênh realtime bị chặn (proxy, mạng) | P2 |
| RT-010 | Bảo mật giữ nguyên: kênh là GET nên không cần CSRF; vẫn có đủ header (X-Frame-Options DENY, CSP), `Cache-Control: no-store`; CSP trang đã cho phép `connect-src 'self'` | P0 |
| RT-011 | **Rời trang thanh toán thì nhả ghế**: khi người đặt đóng/rời trang thanh toán (đổi trang, đóng tab) mà đơn còn `pending`, sau **30 giây chờ** (`HOLD_RELEASE_GRACE_SECONDS`) không ai mở lại kênh của đơn thì đơn bị huỷ và ghế được nhả, người khác thấy ngay. Mở lại/tải lại trang trong 30 giây thì giữ nguyên. Đơn đã trả hoặc đã huỷ không bị ảnh hưởng. Người đã vào trang nhưng để mở thì vẫn giữ tới hết giờ giữ (8 phút) | P0 |

## Phát sự kiện ở đâu (backend)
`core/realtime.py` (bộ phát trong tiến trình, an toàn đa luồng) → `bookings/service.py` gọi `notify(booking)` sau khi **commit** (tạo đơn, huỷ, check-in; thanh toán gọi qua `payments/service.py`) và `expire_stale` khi hết hạn giữ. Kênh nằm ở `modules/realtime/router.py`.

## Phía giao diện
Hook `lib/useEventStream.ts`; `useSeatMap`, `useBooking`, `useMyBookings`, `AdminLayout` đăng ký kênh rồi `invalidateQueries`.
