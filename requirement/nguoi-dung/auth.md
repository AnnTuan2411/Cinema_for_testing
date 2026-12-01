# auth – Đăng ký / đăng nhập

Module backend: `users` (dữ liệu người dùng), `auth` (đăng ký, đăng nhập, phiên). Frontend: `features/auth`.

## Mục tiêu
Cho phép người dùng tạo tài khoản và đăng nhập để đặt vé; phân quyền `user` / `admin`.

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| AUTH-001 | Đăng ký bằng email, mật khẩu, họ tên | P0 |
| AUTH-002 | Đăng nhập bằng email + mật khẩu | P0 |
| AUTH-003 | Đăng xuất (xoá cookie phiên) | P0 |
| AUTH-004 | Lấy thông tin người dùng hiện tại (`/auth/me`) | P0 |
| AUTH-005 | Route đặt vé/vé của tôi yêu cầu đăng nhập; route admin yêu cầu `role=admin` | P0 |
| AUTH-006 | Sau đăng nhập quay lại trang trước đó | P1 |

## Quy tắc
- Email hợp lệ, không phân biệt hoa/thường, duy nhất.
- Mật khẩu 8–72 byte (giới hạn bcrypt), băm bằng bcrypt, không lưu/ghi log bản rõ.
- Họ tên 2–100 ký tự: chỉ chữ cái Unicode, khoảng trắng, `.`, `'`, `-` (từ chối `<`, `>`…).
- Phiên là **JWT trong cookie `HttpOnly`**, `SameSite=Lax`, `Secure` khi chạy production. JavaScript không đọc được token.
- Đăng nhập sai trả cùng một lỗi `invalid_credentials` (không tiết lộ email có tồn tại).

## API (`/api/v1`)
| Method | Đường dẫn | Mô tả |
|--------|-----------|-------|
| POST | `/auth/register` | 201 + `UserOut`, set cookie |
| POST | `/auth/login` | 200 + `UserOut`, set cookie |
| POST | `/auth/logout` | 204 |
| GET | `/auth/me` | 200 `UserOut` hoặc 401 |

`UserOut = { id, email, full_name, role, phone?, birth_date?, gender? }` (các trường hồ sơ xem [profile.md](profile.md)).

## Tiêu chí chấp nhận
- Đăng ký email trùng → 409 `email_taken`.
- Đăng ký họ tên chứa `<script>` → 422 `validation_error`.
- Gọi `/auth/me` không cookie → 401 `not_authenticated`.
- Token không xuất hiện trong body, `localStorage` hay `sessionStorage`.
