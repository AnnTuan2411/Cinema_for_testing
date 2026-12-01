# movies – Phim

Module backend: `movies`. Frontend: `features/movies`. Thao tác ghi do module `admin` gọi (xem [admin.md](../quan-tri/admin.md)).

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| MOV-001 | Danh sách phim, lọc theo trạng thái `now_showing` / `coming_soon` | P0 |
| MOV-007 | Trang Phim chỉ có **2 tab**: "Đang chiếu" và "Sắp chiếu" (không có "Tất cả"); luôn có đúng một tab được chọn và **mặc định là "Đang chiếu"** khi vào trang. API `GET /movies` vẫn cho phép bỏ `status` (trả tất cả) để các nơi khác dùng | P0 |
| MOV-002 | Tìm theo tên (`q`), lọc theo thể loại (`genre`) | P0 |
| MOV-003 | Trang chi tiết phim: nội dung, thời lượng, độ tuổi, điểm, thể loại | P0 |
| MOV-004 | Chi tiết phim hiển thị các suất chiếu còn hiệu lực (xem [showtimes.md](showtimes.md)) | P0 |
| MOV-006 | Admin thêm/đổi/xoá **ảnh poster** thật cho phim (PNG/JPEG/WebP ≤ 4 MB; server xác thực, cắt và nén lại WebP 400×600, tỉ lệ 2:3). Chưa có ảnh thì dùng poster minh hoạ tự sinh. Ảnh phục vụ qua `GET /movies/{id}/poster?v=<poster_version>`; `MovieOut` có `poster_version` (0 = chưa có) | P0 |
| MOV-005 | Poster placeholder sinh từ `poster_hue` và chữ cái đầu tên phim | P1 |

## Mô hình dữ liệu `Movie`
`id, title (≤200), synopsis (≤4000), genres[] (khoá: action, drama, comedy, sci-fi, horror, romance, animation, thriller), duration_minutes (30–300), age_rating (P, T13, T16, T18), release_date, poster_hue (0–359), score (0–10)`

`status` **tính từ** `release_date`: `<= hôm nay` → `now_showing`, ngược lại `coming_soon`.

## Quy tắc
- Mọi chuỗi tự do (`title`, `synopsis`) được hiển thị dạng **văn bản thuần**; không bao giờ render HTML (xem [security.md](../bao-mat/security.md)).
- Không xoá phim còn suất chiếu (409 `movie_has_showtimes`).

## API (`/api/v1`)
| Method | Đường dẫn | Mô tả |
|--------|-----------|-------|
| GET | `/movies?q=&genre=&status=` | Danh sách |
| GET | `/movies/{id}` | Chi tiết, 404 `movie_not_found` |

## Tiêu chí chấp nhận
- Phim có `synopsis = "<script>alert(1)</script>"` hiển thị đúng ký tự đó trên trang, không chạy script.
