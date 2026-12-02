# Báo Cáo Review Test Cases — AUTH × web

## Tổng quan
- **Nguồn:** [test_cases_auth_web.md](../web/test_cases_auth_web.md) (+ index [TEST_CASES_AUTH_SUMMARY.md](../TEST_CASES_AUTH_SUMMARY.md)) · Mode **REVIEW** · 02-12-2026
- **Số TC review:** 50 (0 `@Deprecated`) · 119 biến thể
- **Kết quả:** 🟢 48 · 🟡 2 · 🔴 0
- **Điểm trung bình:** 11,5/12
- **Loại trừ theo requirements:** REQ-AUTH-17 (Deprecated) · AMB-AUTH-05, 09, 14, 16 ⏭️ (bỏ qua) — không chấm, không đề xuất. Thuộc tính cookie, lộ email khi đăng ký, thời hạn khoá, chuẩn tên quốc tế nằm trong nhóm này.
- **Đối chiếu kết quả chạy:** chưa có `docs/executions/auth/` → không có ghi chú `@NeedsVerify` nào cần dọn.
- **Lưu ý:** bộ TC do cùng phiên sinh ra; điểm dưới đây chấm lại độc lập theo rubric, không mặc nhiên cho đạt.

## Chi tiết từng TC

36 TC đạt 12/12 (001–006, 008, 009, 011–017, 020, 021, 023–033, 035, 038, 041, 042, 044, 048–050 — tức mọi TC không nằm ở bảng dưới). TC có vấn đề:

| TC ID | Điểm | Xếp loại | Vấn đề chính (trích nguyên văn) | Đề xuất sửa |
|---|---|---|---|---|
| 040 | 9/12 | 🟡 | Tiêu chí 6: một TC gánh 5 REQ (09, 10, 12, 25, 32) và 3 loại phản hồi khác nhau (`401`, `422`, `409`) ở cả hai endpoint, ví dụ *"a, b → 401; c, e → 422; d → 409"* — FAIL thì không biết REQ nào hỏng | Tách 3 TC API cùng dải mới: (i) đăng nhập bị từ chối `invalid_credentials` (a, b); (ii) dữ liệu không hợp lệ `422` (c, e); (iii) đăng ký trùng email `409` (d). TC 040 giữ lại nhóm (i), hai TC kia cấp số **nối tiếp** (`CB_AUTH_TC_051`, `052`) |
| 043 | 9/12 | 🟡 | Tiêu chí 2 + 1: phần TC chính viết bằng DevTools — *"Mở DevTools → Console, đọc cookie của trang và nội dung `localStorage`, `sessionStorage`"* — không nằm dưới 🔧; step 1 gộp 3 việc | Chuyển mô tả thao tác DevTools xuống `🔧 Ghi chú kỹ thuật`; phần chính chỉ còn: *"1. Đăng nhập, mở trang `/profile`"* → *"Trang ở trạng thái đã đăng nhập"*. Tách bước đọc cookie / localStorage / sessionStorage thành 3 dòng 🔧 |
| 010 | 10/12 | 🟢 | Tiêu chí 3: step 4 *"So thông báo với thông báo của TC 008"* — phụ thuộc kết quả TC khác | Ghi nguyên văn: *"4. Thông báo là đúng chữ `Email hoặc mật khẩu không đúng.` — giống hệt khi nhập sai mật khẩu của email có thật"* |
| 018 | 10/12 | 🟢 | Tiêu chí 1/3: Pre-Condition *"Đã đăng nhập"* không nêu vai trò, vai trò chỉ nằm trong ngoặc ở Steps *"(đăng nhập vai trò tương ứng trước)"* | Pre-Condition: *"Có `USER1` và `ADMIN`; trước mỗi biến thể đăng nhập đúng vai trò ghi trong bảng"*; thêm cột vai trò vào bảng biến thể |
| 022 | 10/12 | 🟢 | Tiêu chí 6: biến thể c *"Dán chuỗi 101 chữ A"* kiểm trình duyệt chặn gõ, khác loại với a, b (kiểm máy chủ chấp nhận) | Chuyển c sang TC riêng "ô giới hạn độ dài ký tự" (nối tiếp dải), 022 chỉ còn a, b |
| 034 | 10/12 | 🟢 | Như 022: biến thể c *"Dán chuỗi 73 ký tự"* | Tách c ra cùng TC giới hạn ký tự của ô Mật khẩu |
| 046 | 10/12 | 🟢 | Tiêu chí 2: step 3 *"Kiểm tra thuộc tính của các ô trong DevTools"* nằm ở phần chính | Bỏ khỏi Steps chính, dồn vào `🔧`; step chính chỉ còn *"gõ chữ vào ô Mật khẩu → bị che"* |
| 047 | 10/12 | 🟢 | Tiêu chí 1/4: step 2 gồm 2 việc (nhập hai ô + nhấn Tab); Test Data không chỉ rõ bước nào dùng giá trị nào | Tách: *2. Nhập email và mật khẩu*; *3. Nhấn Tab từ ô Email*; ghi Test Data theo từng bước |
| 007 | 11/12 | 🟢 | Tiêu chí 6: bảng trộn 4 biến thể nút **mờ** với 1 biến thể nút **bật** (e) | Chấp nhận được (cùng một quan sát "trạng thái nút") — nếu muốn chặt: tách e thành TC "nút bật khi đủ hai ô" |
| 019 | 11/12 | 🟢 | Tiêu chí 4: Test Data có mật khẩu đúng `AutoLock@12345` nhưng Pre-Condition không nói tài khoản đăng ký bằng đúng mật khẩu này | Thêm vào Pre-Condition: *"Đăng ký `auto_lock_<epoch>@example.com` với mật khẩu `AutoLock@12345`"* |
| 036 | 11/12 | 🟢 | Biến thể d *"dán ký tự Tab"* khó thực hiện bằng tay | Ghi rõ cách: *"gõ `Pass`, `word1` ở hai ô tạm rồi sao chép ký tự Tab từ trình soạn thảo"* hoặc để TC tự động hoá |
| 037 | 11/12 | 🟢 | Step 1 *"Mở trang theo biến thể, nhập dữ liệu sai"* gộp 2 việc | Tách 2 dòng |
| 039 | 11/12 | 🟢 | Test Data b tạo tài khoản mới mỗi lần chạy nhưng không ghi rõ để dư tài khoản | Ghi *"tạo tài khoản mới — không xoá được (RISK-AUTH-05)"* |
| 045 | 11/12 | 🟢 | Hai bước thuộc hai trạng thái khác nhau (Khách → User) trong cùng một luồng | Chấp nhận được; nếu cần pass-rate riêng, tách Khách / User |

## Đối soát loại kiểm thử (4 vòng)

| Vòng | Nhánh | Trạng thái | Ghi chú |
|---|---|---|---|
| 1 | UI cơ bản | ✅ | 001–002. Nhãn nguyên văn, trạng thái mặc định, focus (login) có đủ. Form đăng ký chưa kiểm ô nào được chọn sẵn / thứ tự Tab (REQ-41 chỉ ghi cho login) → xem Gap 2 |
| 1 | Luồng chính (Smoke) | ✅ | 003–006 |
| 2 | Required · UI Behavior | ✅ | 007, 020 |
| 2 | Validation | 🟡 Nông | Đủ phía giao diện (57 biến thể). **Thiếu phần máy chủ** của giới hạn độ dài (REQ-26, 35) và họ tên toàn khoảng trắng (REQ-30) vì ô nhập chặn gõ → Gap 1 |
| 2 | EP · BVA | 🟡 | Biên dưới/giữa có (021, 022, 033, 034); biên trên chỉ kiểm được ở mức ô chặn, chưa kiểm máy chủ từ chối ký tự thứ 101 / 73 → Gap 1 |
| 2 | Business Rule · State Transition · Use Case | ✅ | 008–010, 013, 015, 017–019, 031, 032 |
| 2 | Error Guessing | ✅ | 038, 042 |
| 2 | Decision Table · Dependency · Save/Edit/Delete | ➖ | Lý do kỹ thuật hợp lệ (xem index) |
| 3 | Permission | ✅ | 018, 044, 045. User mở `/admin` thuộc module `DASH` — không tính thiếu |
| 3 | Security | ✅ | 010, 019, 036, 040–043. Cookie/lộ email: loại trừ (AMB-09, 05) |
| 3 | API | 🟡 | 039–040 đã có nhưng nhồi nhiều REQ (xem TC 040) |
| 3 | Database · Logging/Audit | ⏭️ | **Lỗi ghi nhãn**: index ghi *"Chủ dự án quyết 02-12-2026"* nhưng chủ dự án chưa ra quyết định này — chỉ có chú thích "chưa xác nhận quyền" ở README. Cần xác nhận lại (xem Khuyến nghị 1) |
| 3 | Integration | ➖ | Hợp lệ — `AUTH` không tích hợp ngoài |
| 4 | Compatibility | ⏭️ | Chrome-only theo master test plan — có căn cứ; vẫn cần chủ dự án xác nhận dòng quyết định |
| 4 | Responsive · Performance | ⏭️ | Như Database: người quyết chưa được xác nhận |
| 4 | Accessibility | ✅ | 047 |
| 4 | Localization | ✅ | 048–050 |
| 4 | Reliability (mất mạng, hết phiên) | ⏭️ | **Lỗi ghi nhãn**: lý do dẫn `AMB-AUTH-09` nhưng AMB-09 là thuộc tính cookie, không phải hành vi mất mạng/hết phiên. Lý do đúng: chưa có đặc tả — đổi lời dẫn |
| 4 | Regression · E2E | ➖ / ✅ | Chưa có bug đã đóng · E2E gộp ở Use Case |

## Coverage Gaps (TC còn thiếu)

| # | Kịch bản thiếu | Vòng / Nhánh | Priority đề xuất |
|---|---|---|---|
| 1 | API: đăng ký với họ tên 101 ký tự → lỗi dữ liệu · mật khẩu 73 ký tự → lỗi dữ liệu · họ tên `   ` (3 dấu cách) → lỗi dữ liệu (REQ-26, 35, 30 — giao diện chặn gõ nên chỉ API kiểm được phía máy chủ) | V2 · BVA / V3 · API | Medium |
| 2 | Trang Đăng ký: ô nào được chọn sẵn khi mở, thứ tự Tab (chưa có evidence → gắn `@NeedsVerify`, recon trước) | V1 · UI cơ bản / V4 · Accessibility | Low |

## TC trùng lặp — đề xuất merge
- TC 037 (REQ-39) trùng một phần với 011a, 026a, 030a (cùng thông báo chung). **Giữ** vì chỉ 037 kiểm "không ô nào bị tô viền lỗi / không `aria-invalid`" — không merge.
- TC 008 ≈ TC 040a (cùng hành vi qua UI và qua API) — chấp nhận, hai tầng khác nhau.

## Kết luận & Khuyến nghị
1. **Xác nhận lại các nhánh ⏭️** (Database, Logging, Responsive, Performance, Reliability): index đang ghi người quyết là "Chủ dự án" dù chưa được quyết. Cần bạn xác nhận từng nhánh hoặc tôi sửa thành "chờ xác nhận"; đồng thời sửa lời dẫn AMB-09 ở nhánh Reliability.
2. Tách TC 040 thành 3 TC API đúng loại phản hồi, thêm TC API cho Gap 1 (TC mới nối tiếp `051`…).
3. Sửa 4 TC có lỗi cách viết rõ nhất: **043, 010, 018, 046** (ngôn ngữ DevTools ở phần chính · phụ thuộc TC khác · Pre-Condition thiếu vai trò).
4. Tách biến thể "ô chặn gõ" (022c, 034c) sang TC riêng để không trộn loại phản hồi.
5. Khi dev xong REQ-21, 28, 29, 36, 42: chạy 018, 019, 029, 036 để xác nhận FAIL → PASS rồi gỡ tag `@ChuaBuild`.
