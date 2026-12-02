# Execution Report — AUTH · Part 01 Smoke + Part 02 Đăng nhập · Đăng xuất · Phiên

| Thông tin | Nội dung |
|---|---|
| Run ID | run_1796224418 |
| Nền tảng | `web` |
| Loại nguồn | `Bộ TC` |
| Nguồn TC | [part_01_web_smoke.md](../../../../testcases/auth/web/parts/part_01_web_smoke.md) · [part_02_web_dang-nhap-phien.md](../../../../testcases/auth/web/parts/part_02_web_dang-nhap-phien.md) |
| Phạm vi | 19 TC (`CB_AUTH_TC_001` → `019`) · 0 TC `@Deprecated` bị loại |
| Môi trường | `http://localhost:5173` — local, riêng |
| Build / Version | Không có — bản build đã có phần kiểm độ dài 8–20 ký tự (xem FAIL #1, #2) |
| Tài khoản | `USER1`, `ADMIN` (từ `.env`) + 2 tài khoản tự đăng ký (mục 5) |
| Người thực hiện | tester (agent hỗ trợ) |
| Bắt đầu → Kết thúc | 02-12-2026 22:13 → 22:19 |
| Môi trường dùng chung? | Không — môi trường local riêng, auto-skip TC phá huỷ TẮT |
| Video | Không — chưa nạp tool quay (`browser_start_video`; phiên chỉ có trình duyệt tích hợp). User đã chọn chạy không video |

> Cách thao tác: ô nhập chủ yếu điền bằng thao tác gán giá trị + sự kiện `input` (mô phỏng gõ), nút bấm bằng click thật; TC 003, 004, 005, 014 gõ và bấm bằng chuột/bàn phím thật.

## 1. Tổng kết

| Trạng thái | Số lượng | Tỷ lệ |
|---|---|---|
| ✅ PASS | 15 | 78.9% |
| ❌ FAIL | 4 | 21.1% |
| ⚠️ BLOCKED | 0 | 0% |
| ⏭️ SKIPPED | 0 | 0% |
| **Tổng** | **19** | 100% |

> **Pass rate (không tính SKIPPED):** 15/19 = 78.9%
>
> **Cập nhật 02-12-2026:** TC 002 và 011 đã được sửa và chạy lại **PASS** — xem [run_1796225400](../run_1796225400/execution_report.md). Số liệu bên dưới là của lần chạy gốc.
>
> Trong 4 FAIL: **2 là TC chưa build** (018, 019 — `@ChuaBuild`, dự kiến FAIL), **2 là TC cũ so với bản build mới** (002, 011 — `@NeedsVerify`, chưa phải bug).

## 2. Kết quả từng TC

| TC ID | Test Scenario | Kết quả | Bước fail | Ghi chú |
|---|---|---|---|---|
| CB_AUTH_TC_001 | Trang Đăng nhập hiển thị đủ thành phần mặc định | ✅ PASS | — | Nút mờ (disabled), không ô nào được chọn sẵn, không có link quên mật khẩu / nút hiện-ẩn |
| CB_AUTH_TC_002 | Trang Đăng ký hiển thị đủ thành phần mặc định | ❌ FAIL | 2 | `@NeedsVerify` — xem FAIL #1 |
| CB_AUTH_TC_003 | Đăng nhập thành công bằng User → trang chủ | ✅ PASS | — | Header hiện tên `Nguyen Van A` |
| CB_AUTH_TC_004 | Đăng nhập Admin → trang chủ, menu Admin | ✅ PASS | — | Menu có `Quản trị`, `Hồ sơ`; không có `Bắp nước`, `Tra cứu vé`, `Vé của tôi` |
| CB_AUTH_TC_005 | Đăng ký thành công → tự đăng nhập | ✅ PASS | — | 🔧 `POST /auth/register` trả `201` ✅ |
| CB_AUTH_TC_006 | Đăng xuất về trạng thái khách | ✅ PASS | — | 🔧 `GET /auth/me` trả `401` ✅ sau F5 |
| CB_AUTH_TC_007 | Nút Đăng nhập chỉ bấm được khi đủ Email + Mật khẩu | ✅ PASS | — | Biến thể a–e đều đúng. Ô email kiểu `email` tự cắt 3 dấu cách (biến thể d) — nút vẫn mờ |
| CB_AUTH_TC_008 | Sai mật khẩu → thông báo chung | ✅ PASS | — | 🔧 `401`, mã `invalid_credentials` ✅; thông báo nằm trong `role="alert"` |
| CB_AUTH_TC_009 | Form giữ giá trị sau đăng nhập lỗi | ✅ PASS | — | Mật khẩu còn 13 ký tự, nút vẫn bấm được |
| CB_AUTH_TC_010 | Email chưa đăng ký → cùng thông báo | ✅ PASS | — | Chữ giống hệt TC 008 (chạy chung một lượt với TC 009: cùng dữ liệu, cùng thao tác) |
| CB_AUTH_TC_011 | Email sai định dạng bị từ chối | ❌ FAIL | 3–4 · biến thể `a`, `b` | `@NeedsVerify` — xem FAIL #2. Biến thể `c`, `d` PASS |
| CB_AUTH_TC_012 | Email miền `.test` bị từ chối | ✅ PASS | — | Email 18 ký tự; hiện thông báo chung, `422` |
| CB_AUTH_TC_013 | Email không phân biệt hoa/thường | ✅ PASS | — | `VANA@GMAIL.COM` vào được |
| CB_AUTH_TC_014 | Enter trong ô Mật khẩu gửi form | ✅ PASS | — | Gõ + nhấn `Enter` thật |
| CB_AUTH_TC_015 | Đăng nhập xong quay lại trang đang định vào | ✅ PASS | — | `/tickets` → `/login` → đăng nhập → `/tickets`, tiêu đề `VÉ CỦA TÔI` |
| CB_AUTH_TC_016 | Phiên được giữ khi tải lại | ✅ PASS | — | Biến thể a (`/profile`), b (`/tickets`); 🔧 `/auth/me` `200` ✅ |
| CB_AUTH_TC_017 | Đăng xuất ở `/tickets` → `/login`, Back không xem lại vé | ✅ PASS | — | Back kết thúc ở `/login`, không hiện danh sách vé |
| CB_AUTH_TC_018 | Người đã đăng nhập bị chặn vào `/login`, `/register` | ❌ FAIL | 2 · biến thể `a`, `b`, `c`, `d` | `@ChuaBuild` — xem FAIL #3 |
| CB_AUTH_TC_019 | Sai mật khẩu 5 lần → khoá tài khoản | ❌ FAIL | 2 | `@ChuaBuild` — xem FAIL #4 |

## 3. Chi tiết TC FAIL

### FAIL #1 — CB_AUTH_TC_002 · Trang Đăng ký hiển thị đủ thành phần ở trạng thái mặc định

| | |
|---|---|
| REQ ID | REQ-AUTH-23 |
| Priority | High |
| Bước fail | Bước 2 |
| **Expected** | Gợi ý dưới ô Họ và tên `Chỉ gồm chữ cái, khoảng trắng, dấu chấm, gạch nối và dấu nháy.`; gợi ý dưới ô Mật khẩu `Từ 8 đến 72 ký tự.` |
| **Actual** | Gợi ý dưới ô Họ và tên `Chữ cái, khoảng trắng, dấu nháy đơn và gạch nối; 8–20 ký tự.`; dưới ô Mật khẩu `Từ 8 đến 20 ký tự.`. Các thành phần khác (tiêu đề, nhãn, nút mờ, link `Đăng nhập`) khớp |
| Evidence | ![](evidence/CB_AUTH_TC_002_goi_y_khac_TC.jpg) |
| Tái hiện được? | Có — 2/2 lần (mở trang 2 lần) |
| Phân loại | ⚠️ **TC cũ, không phải bug** — TC có `@NeedsVerify` và ghi chú *"chữ gợi ý sẽ đổi theo ticket AUTH-VAL-20261202, chưa sửa"*. Chữ thực tế khớp REQ mới (đặc tả 8–20 ký tự). Cần cập nhật Expected của TC, **không** báo bug |

### FAIL #2 — CB_AUTH_TC_011 · Email sai định dạng bị máy chủ từ chối, hiện thông báo dữ liệu chung

| | |
|---|---|
| REQ ID | REQ-AUTH-11 |
| Priority | Medium |
| Bước fail | Bước 3–4 · biến thể **`a`** (`abc`), **`b`** (`abc@`) — biến thể `c`, `d` PASS |
| **Expected** | Biến thể a, b: bấm `Đăng nhập` → gửi đi, hiện `Dữ liệu chưa hợp lệ, vui lòng kiểm tra lại.` |
| **Actual** | Biến thể a, b: hiện `Email phải từ 8 đến 20 ký tự.` ngay trên trang, **không** gửi yêu cầu lên máy chủ (không có `POST` tương ứng). Biến thể c (`@example.com`, 12 ký tự), d (`a b@example.com`, 15 ký tự) khớp: gửi đi, `422`, thông báo chung |
| Tái hiện được? | Có — chạy 1 lần, thông báo ổn định ở cả hai biến thể |
| Phân loại | ⚠️ **TC cũ, không phải bug** — `a` (3 ký tự) và `b` (4 ký tự) nằm dưới ngưỡng 8 ký tự của **REQ-AUTH-44** (đăng nhập kiểm độ dài email), nên bị kiểm độ dài chặn trước kiểm định dạng. Dữ liệu biến thể của TC cần đổi sang email ≥ 8 ký tự sai định dạng. Đề xuất `/review-testcases`, **không** `/create-bug-report` |

### FAIL #3 — CB_AUTH_TC_018 · Người đã đăng nhập bị chặn vào `/login` và `/register`

| | |
|---|---|
| REQ ID | REQ-AUTH-21 |
| Priority | High |
| Bước fail | Bước 2 · cả 4 biến thể: `a` (User → `/login`), `b` (User → `/register`), `c` (Admin → `/login`), `d` (Admin → `/register`) |
| **Expected** | Tự chuyển về `/`, form không hiện |
| **Actual** | Cả 4 biến thể: URL giữ nguyên `/login` hoặc `/register`, form đăng nhập/đăng ký vẫn hiện trong khi header đã ở trạng thái đăng nhập |
| Evidence | ![](evidence/CB_AUTH_TC_018_a_login_van_hien_form.jpg) (biến thể a) |
| Tái hiện được? | Có — 4/4 biến thể |
| Phân loại | 🔶 **Chưa build** (`@ChuaBuild`, ASM-AUTH-02) — đúng như TC cảnh báo. Giữ làm bug chờ dev, hoặc để TC FAIL tới khi dev làm |

### FAIL #4 — CB_AUTH_TC_019 · Sai mật khẩu 5 lần liên tiếp → khoá tài khoản

| | |
|---|---|
| REQ ID | REQ-AUTH-42 |
| Priority | Critical |
| Bước fail | Bước 2 (lần thứ 6, nhập đúng mật khẩu) |
| **Expected** | Đăng nhập bị từ chối dù mật khẩu đúng |
| **Actual** | Bước 1: 5 lần sai, mỗi lần hiện `Email hoặc mật khẩu không đúng.` (`401` ×5) — khớp. Bước 2: lần thứ 6 nhập đúng → `POST /auth/login` trả `200`, vào được hệ thống (header hiện `Auto Lock Test`). Bước 3: `USER1` đăng nhập bình thường — khớp |
| Tái hiện được? | Có — 1 lần, tài khoản riêng của TC |
| Phân loại | 🔶 **Chưa build** (`@ChuaBuild`, AMB-AUTH-14). Đây là rủi ro bảo mật (brute-force không bị chặn) — đề xuất báo bug chờ dev |
| Lưu ý | Có một thông báo `Đã có lỗi xảy ra. Vui lòng thử lại.` + nút `Thử lại` hiện trên trang chủ sau khi vào được — xem phát hiện ngoài TC bên dưới |

## 4. TC BLOCKED

| TC ID | Nguyên nhân chặn | Cần gì để chạy được |
|---|---|---|
| — | Không có | — |

## 5. Dữ liệu đã tạo & dọn dẹp

| Dữ liệu | Nơi tạo | Đã xoá? |
|---|---|---|
| Tài khoản `rgtpfbp1@example.com` (`Auto Register Test`) | TC 005 · `/register` | ❌ Chưa — giao diện không có chức năng xoá tài khoản |
| Tài khoản `lktpfbut@example.com` (`Auto Lock Test`) | TC 019 · `/register` | ❌ Chưa — như trên |

> Môi trường local riêng, 2 tài khoản test không ảnh hưởng dữ liệu người khác. Cần xoá thì làm trực tiếp trên CSDL hoặc qua trang Quản trị (nếu có). Không có lần chạy nào làm đổi dữ liệu của `USER1`, `ADMIN`. Chưa đối chiếu số liệu hệ thống trước/sau (không có chỉ số tổng người dùng để so trong phạm vi TC).

## 6. Đề xuất bước tiếp theo

- **FAIL #1, #2 (TC cũ)** → `/review-testcases` mode FIX hoặc `/update-testcases-from-impact`: cập nhật Expected TC 002 (gợi ý `8–20 ký tự`) và dữ liệu biến thể a, b của TC 011 (email ≥ 8 ký tự sai định dạng). Sau đó gỡ `@NeedsVerify`.
- **FAIL #3, #4 (`@ChuaBuild`)** → `/create-bug-report` nếu muốn ghi nhận cho dev; TC 019 là rủi ro bảo mật Critical.
- **TC 001, 003–010, 012–017 PASS ổn định** — các TC đã xác nhận trên UI. Ghi chú: TC 011 nay cho thấy kiểm độ dài email của đăng nhập (REQ-AUTH-44) **đã build** — cập nhật trạng thái REQ-AUTH-44 từ ⚪ sang 🟢 khi review.
- **Phát hiện ngoài TC:** trang chủ gọi `GET /api/v1/movies?status=now_showing` và `?status=coming_soon` đều trả `500 Internal Server Error` mỗi lần tải; sau khi đăng nhập ở TC 019 trang chủ hiện `Đã có lỗi xảy ra. Vui lòng thử lại.`. Không thuộc phạm vi AUTH — nên báo cho module phim.
- Chưa chạy: Part 03 (Đăng ký), 04 (Technical), 05 (Non-functional).
