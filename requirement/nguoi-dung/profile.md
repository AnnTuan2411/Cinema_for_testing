# profile – Hồ sơ cá nhân

Module backend: `users` (thêm router `/profile`). Frontend: `features/profile`.

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| PRF-001 | Người dùng đăng nhập xem và sửa: họ tên, số điện thoại, ngày sinh, giới tính | P0 |
| PRF-002 | Email chỉ hiển thị, không đổi được | P0 |
| PRF-003 | Đổi mật khẩu: nhập mật khẩu hiện tại + mật khẩu mới (**8–20 ký tự**) + nhập lại | P0 |
| PRF-004 | Sau khi lưu, tên trên header cập nhật ngay | P1 |
| PRF-005 | Trang `/profile` chỉ cho người đã đăng nhập; chứa cả thẻ thành viên ([membership.md](membership.md)) | P0 |

## Avatar (bổ sung)
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| PRF-006 | Người dùng tải ảnh đại diện (PNG/JPEG/WebP ≤ 2 MB) và xoá ảnh | P0 |
| PRF-007 | Server **kiểm tra ảnh thật** bằng thư viện ảnh (không tin Content-Type/đuôi file), từ chối SVG và định dạng lạ, giới hạn kích thước điểm ảnh, cắt vuông giữa và **nén lại thành WebP 256×256** (xoá EXIF/metadata) | P0 |
| PRF-008 | Avatar hiển thị cạnh tên người dùng trên header và trong hồ sơ; chưa có ảnh thì hiện chữ cái đầu của tên | P0 |

- Ảnh lưu trong CSDL (cột nhị phân), phục vụ qua `GET /profile/avatar` với `Content-Type: image/webp`, `X-Content-Type-Options: nosniff`; chỉ chủ tài khoản xem. `UserOut` có `avatar_version` (0 = chưa có) để làm mới bộ nhớ đệm.
- `PUT /profile/avatar` (thân là byte ảnh thô, giới hạn 2 MB khi đọc luồng, quá lớn → 413 `avatar_too_large`; ảnh hỏng/sai loại → 422 `invalid_image`), `DELETE /profile/avatar` → 204.

## Quy tắc
- Họ tên: cùng whitelist như lúc đăng ký (chữ cái Unicode, khoảng trắng, `.`, `'`, `-`).
- Số điện thoại: di động Việt Nam; chấp nhận `0xxxxxxxxx` hoặc `+84xxxxxxxxx`, bỏ khoảng trắng/dấu chấm/gạch; lưu dạng `0xxxxxxxxx`. Để trống = xoá.
- Ngày sinh: không ở tương lai, không trước 1900-01-01. Giới tính: `male | female | other` hoặc trống.
- Sai mật khẩu hiện tại → 422 `wrong_password`; mật khẩu mới được băm bcrypt, không ghi log.
- Mọi trường văn bản chỉ hiển thị dạng text (chống XSS).

## API (`/api/v1`, yêu cầu đăng nhập)
| Method | Đường dẫn | Ghi chú |
|--------|-----------|---------|
| GET | `/profile` | `UserOut` (thêm `phone`, `birth_date`, `gender`) |
| PUT | `/profile` | Cập nhật 4 trường trên |
| PUT | `/profile/password` | `{ current_password, new_password }` → 204 |
