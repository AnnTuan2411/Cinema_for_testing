# Test Cases — Đăng nhập · Đăng ký (`AUTH`) — Web

> Index: [TEST_CASES_AUTH_SUMMARY.md](../TEST_CASES_AUTH_SUMMARY.md) · Requirements: [requirements_auth_web.md](../../../requirements/auth/web/requirements_auth_web.md)

| Thuộc tính | Giá trị |
|---|---|
| Nền tảng | Web (Google Chrome) — `http://localhost:5173` |
| Độ hạt | **GỘP** — biến thể cùng một trường, cùng loại phản hồi nằm chung 1 TC (mã `-a`, `-b`…, tối đa 6/TC) |
| Mức rủi ro | **Cao** → độ sâu **Đầy đủ**. Căn cứ: đăng nhập/đăng ký là cổng vào mọi module khác; có vai trò Admin; liên quan phiên và thông tin tài khoản. *Nâng lên khi:* đã ở mức cao nhất. *Hạ xuống khi:* không áp dụng |
| Dải TC ID | `CB_AUTH_TC_001` → `CB_AUTH_TC_054` |
| Tài khoản | `USER1`, `ADMIN` trong `.env` (không ghi vào tài liệu). Tài khoản mới tự sinh dạng `<2 ký tự tiền tố><6 ký tự base36 của epoch>@example.com` — **20 ký tự** (REQ-AUTH-43, 44; VD `rgtpe5c0@example.com`) — **không** dùng miền `@auto.test` (server từ chối, REQ-AUTH-12) |
| Quy ước | Test Data "email đã có tài khoản" = email của `USER1`. Thử *tên / mật khẩu hợp lệ* bằng email này: kết quả mong đợi là `Email này đã được đăng ký.` (nghĩa là họ tên và mật khẩu đã qua kiểm tra, **không** tạo tài khoản mới). Các TC đăng ký thành công tạo tài khoản không xoá được (RISK-AUTH-05) |
| Tag đặc biệt | `@ChuaBuild` = REQ đã chốt nhưng hệ thống chưa làm (TC sẽ FAIL tới khi dev xong) · `@TechCheck` = cần DevTools · `@NeedsVerify` = nguyên văn thông báo / chữ hiển thị chưa có evidence (chờ AMB-AUTH-22 hoặc recon sau build) · Tài khoản khoá (TC 019) phải là tài khoản **tự đăng ký riêng**, **không** dùng `USER1`/`USER2`/`ADMIN` (RISK-AUTH-06) |

## Bản đồ các phần

Bộ TC đã tách theo ranh giới Vòng (vượt ngưỡng 50 TC ở độ hạt GỘP). **Dòng TC nằm ở các file dưới đây**, file này giữ phần thuộc tính chung.

| File | Nội dung | Số TC | Dải TC ID |
|---|---|---|---|
| [parts/part_01_web_smoke.md](parts/part_01_web_smoke.md) | Vòng 1 — Smoke | 6 | `CB_AUTH_TC_001` → `CB_AUTH_TC_006` |
| [parts/part_02_web_dang-nhap-phien.md](parts/part_02_web_dang-nhap-phien.md) | Vòng 2 — Functional · 2.1 Đăng nhập · Đăng xuất · Phiên | 13 | `CB_AUTH_TC_007` → `CB_AUTH_TC_019` |
| [parts/part_03_web_dang-ky.md](parts/part_03_web_dang-ky.md) | Vòng 2 — Functional · 2.2 Đăng ký — Họ và tên · Email · Mật khẩu | 22 | `CB_AUTH_TC_020` → `038` + `051` → `053` |
| [parts/part_04_web_technical.md](parts/part_04_web_technical.md) | Vòng 3 — Technical | 9 | `CB_AUTH_TC_039` → `046` + `054` |
| [parts/part_05_web_non-functional.md](parts/part_05_web_non-functional.md) | Vòng 4 — Non-functional | 4 | `CB_AUTH_TC_047` → `CB_AUTH_TC_050` |

Thứ tự TC theo vòng: TC 051–053 nằm trong phần Đăng ký, TC 054 trong phần Technical (mã nối tiếp, không đánh lại).
