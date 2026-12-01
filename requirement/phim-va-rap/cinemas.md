# cinemas – Rạp & phòng chiếu

Module backend: `cinemas`. Frontend không có feature riêng; thông tin rạp hiển thị trong `features/showtimes`.

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| CIN-001 | Danh sách rạp kèm các phòng | P0 |
| CIN-002 | Mỗi phòng có số hàng (`seat_rows` 1–26) và số cột (`seat_cols` 1–30) | P0 |
| CIN-003 | Dữ liệu rạp/phòng nạp từ seed; chưa có giao diện quản lý | P0 |

## Mô hình
- `Cinema`: `id, name, city, address`
- `Room`: `id, cinema_id, name, seat_rows, seat_cols`

## Quy tắc
- Mã ghế = chữ cái hàng + số cột (`A1`…`H15`). **Mỗi hàng có 15 ghế** (mọi phòng, dữ liệu mẫu và DB cũ được nâng lên 15 khi khởi động; vé đã đặt không đổi).
- Hai hàng cuối của phòng là ghế **VIP** (giá ×1.25 tính từ giá thường, làm tròn 1.000đ).
- **3 hàng đầu (A, B, C) rẻ hơn ghế thường (D, E, F) 5.000đ**; chênh lệch với ghế VIP giữ nguyên như trước (VIP vẫn tính từ giá thường của suất chiếu).

## API
`GET /api/v1/cinemas` → `[{ id, name, city, address, rooms: [{ id, name, seat_rows, seat_cols }] }]`
