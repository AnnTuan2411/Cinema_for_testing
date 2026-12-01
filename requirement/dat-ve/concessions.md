# concessions – Combo bắp nước

Module backend: `concessions` (danh mục combo). Tích hợp đơn vé ở `bookings` (bảng `booking_items`). Frontend: `features/concessions` (menu, chọn combo), dùng trong `features/booking`; quản lý ở `features/admin`.

## Luồng
`Chọn ghế → (tuỳ chọn) thêm combo bắp nước + số lượng → Giữ ghế → Thanh toán một lần → vé điện tử ghi kèm combo → nhận bắp nước cùng mã vé tại quầy`

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| CON-001 | Trang "Menu bắp nước" (`/menu`) liệt kê combo đang bán, công khai | P0 |
| CON-002 | Khi chọn ghế, người dùng và khách thêm combo với số lượng 1–10 (tối đa 10 loại khác nhau) | P0 |
| CON-003 | Tiền combo tính ở **server** từ giá hiện hành; đơn lưu **ảnh chụp** tên + đơn giá (đổi giá/xoá combo sau này không làm đổi đơn cũ) | P0 |
| CON-004 | `total_vnd = tạm tính vé − giảm giá thành viên + tiền combo`. Giảm giá thành viên **chỉ áp cho tiền vé**, không áp cho combo | P0 |
| CON-005 | Vé điện tử và màn hình xác nhận tại rạp hiển thị danh sách combo kèm số lượng | P0 |
| CON-006 | Admin quản lý combo: thêm, sửa (tên, mô tả, giá, loại hình, màu), ẩn/hiện, xoá | P0 |
| CON-007 | Combo đang ẩn không đặt được (422 `combo_unavailable`) | P0 |
| CON-009 | Quản trị viên/nhân viên không mua được combo (combo chỉ đi kèm đơn vé, mà admin không đặt vé được: xem BKG-008) | P0 |
| CON-010 | Admin thêm/đổi/xoá **ảnh** cho combo (PNG/JPEG/WebP ≤ 4 MB; server xác thực và nén lại WebP 480×360). Chưa có ảnh thì dùng hình minh hoạ tự sinh như cũ. Ảnh phục vụ qua `GET /concessions/{id}/image?v=<image_version>` | P0 |
| CON-008 | Combo là tuỳ chọn: đơn chỉ có vé vẫn hợp lệ | P0 |

## Mô hình
- `Combo`: `id, name (≤80), description (≤200), price_vnd (5.000–2.000.000), kind (popcorn|drink|combo), hue (0–359), is_active, sort_order`
- `BookingItem`: `booking_id, combo_id (SET NULL khi xoá combo), name, unit_price_vnd, quantity`
- `Booking.concessions_vnd`: tổng tiền combo.

## Quy tắc
- Ảnh combo là hình minh hoạ tự sinh (SVG/CSS) theo `kind` + `hue`; không dùng URL ảnh do người dùng nhập (chống XSS).
- Tên/mô tả combo do admin nhập chỉ hiển thị dạng text.
- Hết hạn giữ ghế / huỷ đơn: combo đi theo đơn (không có tồn kho).

## API (`/api/v1`)
| Method | Đường dẫn | Ghi chú |
|--------|-----------|---------|
| GET | `/concessions` | Combo đang bán |
| POST | `/bookings` | Body thêm `items: [{ combo_id, quantity }]` |
| GET/POST/PUT/DELETE | `/admin/combos` (+ `/{id}`) | Chỉ admin |

## Tiêu chí chấp nhận
- 2 vé 140.000 ₫, hạng Vàng (5%), 1 combo 129.000 ₫ → giảm 7.000 ₫, tổng 262.000 ₫.
- Combo ẩn → 422; gửi giá từ client bị bỏ qua.
