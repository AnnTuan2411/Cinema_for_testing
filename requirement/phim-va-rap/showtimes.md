# showtimes – Suất chiếu & sơ đồ ghế

Module backend: `showtimes`. Frontend: `features/showtimes` (chọn suất) và sơ đồ ghế dùng trong `features/booking`.

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| SHW-001 | Liệt kê suất chiếu theo phim (`movie_id`) và ngày (`date`) | P0 |
| SHW-002 | Chỉ hiển thị suất chưa bắt đầu | P0 |
| SHW-003 | Nhóm suất theo rạp trên giao diện | P1 |
| SHW-004 | Sơ đồ ghế của một suất: mỗi ghế có `kind` (standard/vip) và `status` (available/held/booked) | P0 |
| SHW-005 | Không cho tạo hai suất chồng giờ trong cùng phòng (thời lượng phim + 15 phút dọn phòng) | P0 |

## Mô hình `Showtime`
`id, movie_id, room_id, starts_at (UTC), price_vnd (giá ghế thường)`

## Quy tắc
- Thời gian lưu UTC, hiển thị theo múi giờ `Asia/Ho_Chi_Minh`.
- `held` = ghế thuộc đơn `pending` chưa hết hạn; `booked` = ghế thuộc đơn `paid`.
- Đơn `pending` hết hạn bị giải phóng ghế khi có truy vấn liên quan (lazy expiry).

## API (`/api/v1`)
| Method | Đường dẫn | Mô tả |
|--------|-----------|-------|
| GET | `/showtimes?movie_id=&date=` | Danh sách `ShowtimeOut` |
| GET | `/showtimes/{id}` | Một suất |
| GET | `/showtimes/{id}/seats` | `{ rows, cols, seats: [{ code, row, col, kind, status, price_vnd }] }` |

## Tiêu chí chấp nhận
- Ghế vừa được giữ bởi người A hiển thị `held` cho người B sau khi tải lại sơ đồ.
