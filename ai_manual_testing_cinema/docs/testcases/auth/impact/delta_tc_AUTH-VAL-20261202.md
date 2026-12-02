# Delta TC List — AUTH-VAL-20261202 · module `AUTH`

| Mục | Giá trị |
|---|---|
| Ticket | AUTH-VAL-20261202 (validation đăng nhập / đăng ký) |
| Ngày áp | 02-12-2026 |
| Impact Report nguồn | [impact_AUTH-VAL-20261202.md](../../../requirements/auth/impact/impact_AUTH-VAL-20261202.md) |
| Kế hoạch đã duyệt | [impact_plan_AUTH-VAL-20261202.md](impact_plan_AUTH-VAL-20261202.md) |
| Mốc git trước khi sửa | web → `web/test_cases_auth_web.md` (nay là file thuộc tính chung; dòng TC ở `web/parts/`) — **chưa có trong git** (user duyệt ghi đè 02-12-2026; không có bản đối chiếu) |
| Trạng thái | ⚠️ CÒN VIỆC NGOÀI PHẠM VI |

> Chưa có script automation nào cho module `AUTH` (index ghi "chưa có khung automation"). `/update-automation-from-impact` chưa cần chạy; file này dùng khi có script.
> Quy ước dữ liệu mới: email sinh ≤ 20 ký tự gồm `@miền` = `<2 ký tự tiền tố><6 ký tự base36 của epoch>@example.com` (REQ-AUTH-43, 44).

## TC đã xử lý

| TC ID | Nền tảng | Vòng · Nhánh | Hành động đã làm | Đổi cái gì (cho automation) |
|---|---|---|---|---|
| CB_AUTH_TC_005 | web | V1 · Smoke | ✏️ Đã sửa | Email sinh mới 31 → 20 ký tự (`rg` + base36 epoch) |
| CB_AUTH_TC_009 | web | V2 · Business Rule | ✏️ Đã sửa | Email 39 → 20 ký tự (`no` + base36 epoch); Expected không đổi |
| CB_AUTH_TC_010 | web | V2 · Business Rule | ✏️ Đã sửa | như 009 |
| CB_AUTH_TC_011 | web | V2 · Validation | ✏️ Đã sửa (ghi chú) | Thêm `@NeedsVerify`: nguyên văn thông báo email sai định dạng chờ AMB-AUTH-22b; assertion giữ thông báo chung |
| CB_AUTH_TC_012 | web | V2 · Validation | ✏️ Đã sửa | Email `.test` 37 → 18 ký tự; thêm `@NeedsVerify` |
| CB_AUTH_TC_019 | web | V3 · Security | ✏️ Đã sửa | Email 32 → 20 ký tự (`lk` + base36); Pre-Condition nêu mật khẩu đăng ký |
| CB_AUTH_TC_020 | web | V2 · Required | ✏️ Đã sửa (dữ liệu) | Email 31 → 20 ký tự (`bt` + base36); Expected không đổi |
| CB_AUTH_TC_021 | web | V2 · BVA | ✏️ Đã sửa | Biên dưới 2 → 8: 3 biến thể (`A`, `Van Anh` 7, `  Van Anh ` 7 sau chuẩn hoá); assert `Họ và tên phải từ 8 đến 20 ký tự.` (giả định) · `@ChuaBuild @NeedsVerify` |
| CB_AUTH_TC_022 | web | V2 · BVA | ✏️ Đã sửa | Biên hợp lệ 2/100 → 8/20 ký tự; bỏ biến thể dán 101 ký tự (chuyển sang TC 053) |
| CB_AUTH_TC_023 | web | V2 · EP | ✏️ Đã sửa | Dữ liệu mới 8–20 ký tự, bỏ dấu chấm; Expected không đổi |
| CB_AUTH_TC_024 | web | V2 · EP | ✏️ Đã sửa | Viết lại 4 biến thể hợp lệ nhóm 2; Expected "4 biến thể" |
| CB_AUTH_TC_025 | web | V2 · Business Rule | ✏️ Đã sửa | Thêm biến thể gộp khoảng trắng liên tiếp (b, c) · `@ChuaBuild` |
| CB_AUTH_TC_026 | web | V2 · Validation | ✏️ Đã sửa | Assert thông báo `Họ và tên chỉ gồm chữ cái, khoảng trắng, dấu nháy đơn (') và gạch nối (-); mỗi phần phải có chữ cái.` thay cho thông báo chung · dữ liệu ≥ 8 ký tự · `@ChuaBuild` |
| CB_AUTH_TC_027 | web | V2 · Validation | ✏️ Đã sửa | Bỏ biến thể hai dấu cách liền nhau (nay được gộp); dữ liệu mới; assert thông báo định dạng tên · `@ChuaBuild @NeedsVerify` |
| CB_AUTH_TC_028 | web | V2 · Validation | ✏️ Đã sửa | Viết lại theo "mỗi phần phải có chữ cái"; assert thông báo định dạng tên · `@ChuaBuild` |
| CB_AUTH_TC_029 | web | V2 · Validation | ✏️ Đã sửa — **đảo kết quả** | Trước: nháy cong, dấu chấm được chấp nhận; nay bị từ chối với thông báo định dạng tên · `@ChuaBuild` cho dấu chấm |
| CB_AUTH_TC_030 | web | V2 · Validation | ✏️ Đã sửa (ghi chú) | `@NeedsVerify` như 011 |
| CB_AUTH_TC_033 | web | V2 · BVA | ✏️ Đã sửa | Assert `Mật khẩu phải từ 8 đến 20 ký tự.` thay cho thông báo chung · `@ChuaBuild` |
| CB_AUTH_TC_034 | web | V2 · BVA | ✏️ Đã sửa | Biên hợp lệ 8/72 → 8/20; bỏ biến thể dán 73 ký tự (chuyển sang TC 053) |
| CB_AUTH_TC_036 | web | V3 · Security | ✏️ Đã sửa (ghi chú) | Bỏ "theo REQ-AUTH-39", thêm `@NeedsVerify` (nguyên văn chờ AMB-AUTH-22c) |
| CB_AUTH_TC_037 | web | V2 · Business Rule | ✏️ Đã sửa — **viết lại** | REQ-AUTH-39 đổi nghĩa: mỗi lần một thông báo riêng của ô sai đầu tiên; bỏ assert `aria-invalid` / viền lỗi · `@ChuaBuild` |
| CB_AUTH_TC_039 | web | V3 · API | ✏️ Đã sửa | Email biến thể b 31 → 20 ký tự (`ap` + base36) |
| CB_AUTH_TC_040 | web | V3 · API | ✏️ Đã sửa | Email biến thể b (39 → 20) và c (37 → 18) |
| CB_AUTH_TC_042 | web | V3 · Security | ✏️ Đã sửa | Dữ liệu ≥ 8 ký tự (`😀 Nguyen`, `<script>x</script>`); assert thông báo định dạng tên · `@ChuaBuild` |
| CB_AUTH_TC_047 | web | V4 · Accessibility | ✏️ Đã sửa (dữ liệu) | Email 33 → 20 ký tự (`ay` + base36) |
| CB_AUTH_TC_002 | web | V1 · UI cơ bản | ⏸️ @NeedsVerify — chưa sửa | Gợi ý dưới ô Họ và tên / Mật khẩu sẽ đổi, chưa có chữ mới và ảnh mới → **không** đổi assertion |
| CB_AUTH_TC_048 | web | V4 · Localization | ⏸️ @NeedsVerify — chưa sửa | Gợi ý EN `…dots…`, `8 to 72 characters.` — như TC 002 |
| CB_AUTH_TC_051 | web | V2 · Business Rule | ➕ Mới (trong REQ 🟡 39) | Thứ tự báo lỗi đăng ký: Họ tên → Email → Mật khẩu · `@ChuaBuild` |
| CB_AUTH_TC_052 | web | V2 · Business Rule | ➕ Mới (REQ 39) | Định dạng báo trước độ dài trong ô họ tên · `@ChuaBuild @NeedsVerify` |
| CB_AUTH_TC_053 | web | V2 · BVA | ➕ Mới (REQ 26, 35) | Ô nhập chỉ nhận 20 ký tự khi dán 21 · `@ChuaBuild @NeedsVerify` |
| CB_AUTH_TC_054 | web · API | V3 · API | ➕ Mới (REQ 26, 30, 35) | Máy chủ từ chối họ tên / mật khẩu 21 ký tự và họ tên toàn khoảng trắng · `@ChuaBuild @TechCheck` |

TC không đổi: 001, 003, 004, 006, 007, 008, 013–018, 031, 032, 035, 038, 041, 043–046, 049, 050.
Không TC nào bị `@Deprecated`.

## Ngoài phạm vi

| REQ | Việc còn lại | Command |
|---|---|---|
| REQ-AUTH-44 (⚪ mới) | 5 TC đăng nhập: email sai độ dài · mật khẩu sai độ dài · cả hai ô sai (chỉ thấy thông báo Email) · bản EN · biên 8 và 20 hợp lệ | `/generate-testcases-from-requirements` (BỔ SUNG, `CB_AUTH_TC_055…`) |
| REQ-AUTH-43 (⚪ mới) | 2 TC đăng ký: email 7/21 ký tự bị từ chối; email 8/20 ký tự được chấp nhận | như trên |
| AMB-AUTH-22 | Nguyên văn thông báo: họ tên sai độ dài · email/mật khẩu sai định dạng · họ tên rỗng · EN — để gỡ `@NeedsVerify` ở TC 011, 012, 021, 027, 030, 036, 052 | Chờ user / quan sát khi dev build |

## Nhật ký

| Ngày | Thay đổi |
|---|---|
| 02-12-2026 | Áp lần đầu theo `impact_plan_AUTH-VAL-20261202.md`; user duyệt "APPLY, ghi đè" (file chưa có trong git). Các câu hỏi duyệt còn lại (giả định `Họ và tên phải từ 8 đến 20 ký tự.`, thêm TC 051–054, đổi dữ liệu 026/042) dùng đề xuất của kế hoạch |
| 02-12-2026 | Tách `web/test_cases_auth_web.md` thành 5 file `web/parts/` theo Vòng. TC ID và nội dung không đổi — đường dẫn dòng TC mà automation cần: 001–006 `part_01`, 007–019 `part_02`, 020–038 + 051–053 `part_03`, 039–046 + 054 `part_04`, 047–050 `part_05` |
