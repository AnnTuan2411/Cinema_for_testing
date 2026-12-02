# Impact Plan — AUTH-VAL-20261202 · module `AUTH` · 02-12-2026

| Mục | Giá trị |
|---|---|
| Chế độ | **PLAN** — chưa sửa file TC nào |
| Impact Report nguồn | [impact_AUTH-VAL-20261202.md](../../../requirements/auth/impact/impact_AUTH-VAL-20261202.md) |
| Requirements hiện hành | [requirements_auth_web.md](../../../requirements/auth/web/requirements_auth_web.md) (44 REQ) |
| File TC bị chạm | [web/test_cases_auth_web.md](../web/test_cases_auth_web.md) — *đã tách `web/parts/` sau APPLY, xem [index](../TEST_CASES_AUTH_SUMMARY.md)* (50 TC, độ hạt **GỘP**) + index [TEST_CASES_AUTH_SUMMARY.md](../TEST_CASES_AUTH_SUMMARY.md) |
| Mốc git | ⚠️ **chưa có trong git** — cả `docs/testcases/auth/` lẫn `docs/requirements/auth/` đều chưa được commit (`??`). APPLY sẽ không có bản đối chiếu để lấy lại bản cũ → cần bạn commit trước hoặc xác nhận ghi đè |
| Mapping REQ ↔ TC | ✅ Chắc chắn — theo cột `REQ ID` của bảng TC. Không có mapping suy luận |

## Nhánh 4 vòng bị chạm

```
Nhánh bị chạm: V2 · Validation · V2 · BVA · V2 · Business Rule (đăng nhập/đăng ký) · V3 · Security · V3 · API (dữ liệu) · V4 · Localization (chờ nguyên văn EN)
Nhánh KHÔNG đụng: V1 · Luồng chính (003–006 giữ nguyên) · V2 · Required (020) · V2 · State Transition · V3 · Permission · V4 · Accessibility — giữ nguyên
Nhánh V1 · UI cơ bản: chỉ chạm nhẹ ở TC 002 và 048 (chữ gợi ý dưới ô) — chưa có ảnh mới → KHÔNG sửa, gắn @NeedsVerify (xem mục 3)
```

## Đính chính Impact Report (sau khi đọc nội dung TC thật)

| Impact Report nói | Thực tế khi đọc TC | Xử lý trong kế hoạch |
|---|---|---|
| TC 035 bị ảnh hưởng (thông báo riêng từng ô) | 035 chỉ kiểm mật khẩu 8–20 ký tự, không khoảng trắng → vẫn rơi vào `Email này đã được đăng ký.` | **Không sửa** |
| TC 046 sai vì "không `minlength`/`maxlength`" | 046 chỉ kiểm `type` và `autocomplete`, không nhắc `minlength`/`maxlength` (đó là REQ-AUTH-03) | **Không sửa** — chỉ ghi chú ở REQ |
| TC 026 (`Van2`) và 042 (`😀 Van`, mã script) bị từ chối "vì độ dài, che mất kiểm ký tự" | Quy tắc đã chốt: **định dạng báo trước, độ dài báo sau** → dữ liệu ngắn mà sai ký tự vẫn báo lỗi ký tự | Vẫn **đổi sang chuỗi ≥ 8 ký tự** để TC không phụ thuộc thứ tự kiểm; thứ tự kiểm có TC riêng (mục 4) |
| TC 009, 010, 012, 040 đổi Expected | Chỉ **dữ liệu** (email 37–39 ký tự) cần đổi. Với email ≤ 20 ký tự thì Expected cũ vẫn đúng | Chỉ đổi Test Data |
| TC 007, 047, 049b "kiểm lại nếu…" | Không đổi theo ticket. 047 bước 4 và 049b dùng email `abc` → thông báo chung, giữ theo Assumption AMB-AUTH-22(f) | Không sửa, ghi vào mục chờ AMB-AUTH-22 |
| REQ-AUTH-43, 44 → "viết mới" | REQ ⚪ mới hoàn toàn → **ngoài phạm vi workflow này** | Route sang `/generate-testcases-from-requirements` (mục 5) |

## 1. Kế hoạch sửa từng TC — file `web/test_cases_auth_web.md`

Quy ước email sinh mới (REQ-AUTH-43/44, tối đa 20 ký tự tính cả `@miền`): **`<2 ký tự tiền tố><6 ký tự base36 của epoch>@example.com`** = 8 + 12 = 20 ký tự. Tiền tố theo TC: `rg` (005) · `lk` (019) · `ap` (039) · `no` (009, 010, 040b — email chưa đăng ký) · `no…@auto.test` (012, 040c — 18 ký tự).

### 1a. Chỉ đổi Test Data (Expected giữ nguyên)

| TC ID | Vòng · Nhánh | REQ | Đổi ô nào | Từ → sang |
|---|---|---|---|---|
| CB_AUTH_TC_005 | V1 · Smoke | 37 | Test Data, Steps, Expected (chỗ nhắc email) | `auto_reg_1796169600@example.com` (31) → `rg` + base36 (20 ký tự). Thêm ghi chú: họ tên `Auto Register Test` (18), mật khẩu 13 → trong 8–20 |
| CB_AUTH_TC_009 | V2 · Business Rule | 13 | Test Data, Steps | `auto_khongtontai_…@example.com` (39) → `no` + base36 `@example.com` (20) |
| CB_AUTH_TC_010 | V2 · Business Rule · V3 · Security | 10 | Test Data, Steps | như 009 |
| CB_AUTH_TC_012 | V2 · Validation | 12 | Test Data, Steps | `auto_khongtontai_…@auto.test` (37) → `no` + base36 `@auto.test` (18). Expected: giữ `Dữ liệu chưa hợp lệ…` + gắn `@NeedsVerify` (mục 3) |
| CB_AUTH_TC_019 | V3 · Security | 42 | Pre-Condition, Test Data | `auto_lock_…@example.com` (32) → `lk` + base36 (20). Mật khẩu `AutoLock@12345` (14) giữ. Thêm vào Pre-Condition: đăng ký bằng đúng mật khẩu này (đề xuất review cũ) |
| CB_AUTH_TC_039 | V3 · API | 04, 37, 38 | Test Data biến thể b | `auto_api_…@example.com` (31) → `ap` + base36 (20) |
| CB_AUTH_TC_040 | V3 · API · Security | 09, 10, 12, 25, 32 | Test Data biến thể b, c | b: → `no`+base36 `@example.com` (20); c: → `no`+base36 `@auto.test` (18). Biến thể a, d, e giữ nguyên. Tách TC 040 theo đề xuất review cũ: **chưa làm** (ngoài ticket này) |

### 1b. Đổi Expected + Test Data theo quy tắc họ tên / mật khẩu mới

Thông báo đã biết nguyên văn: `Họ và tên chỉ gồm chữ cái, khoảng trắng, dấu nháy đơn (') và gạch nối (-); mỗi phần phải có chữ cái.` (gọi tắt **`MSG-TÊN-KÝ-TỰ`**) · `Mật khẩu phải từ 8 đến 20 ký tự.` (**`MSG-MK-ĐỘ-DÀI`**). Họ tên sai độ dài dùng **giả định** `Họ và tên phải từ 8 đến 20 ký tự.` (**`MSG-TÊN-ĐỘ-DÀI`**) → đánh dấu `@NeedsVerify` cho tới khi AMB-AUTH-22(a) có nguyên văn.

| TC ID | Vòng · Nhánh | REQ | Thay đổi dự kiến | Tag |
|---|---|---|---|---|
| CB_AUTH_TC_021 | V2 · BVA | 25 | Đổi tên scenario thành *"Họ tên ngắn hơn 8 ký tự bị từ chối"*. Biến thể: a) `A` (1) · b) `Van Anh` (7 — biên dưới) · c) `  Van Anh ` (7 sau khi chuẩn hoá khoảng trắng — kiểm cách đếm AMB-AUTH-18). Expected: hiện `MSG-TÊN-ĐỘ-DÀI`, **không** hiện `Email này đã được đăng ký.` | `@ChuaBuild` `@NeedsVerify` (nguyên văn) |
| CB_AUTH_TC_022 | V2 · BVA | 25, 26 | Đổi thành *"Họ tên ở biên độ dài hợp lệ (8 và 20 ký tự) được chấp nhận"*. a) `AAAAAAAA` (8) · b) `A` lặp 20 lần. Expected: `Email này đã được đăng ký.`. **Bỏ biến thể c** (dán 101 chữ A) → chuyển sang TC mới "ô giới hạn ký tự" (mục 4, đúng đề xuất review cũ) | — (a, b qua được cả hiện tại) |
| CB_AUTH_TC_023 | V2 · EP | 27 | Thay dữ liệu: a `Nguyễn Văn Á` · b `O'Brien Smith` · c `Anne-Marie` · d `Mary-Jane O'Neil` · e `Trần Thị Bích` · f `Иван Петров`. Bỏ `Dr.Who`, `Van A.` (dấu chấm → TC 029), bỏ `O'Brien` (7), `Иван` (4). Tên scenario bỏ chữ "dấu chấm". Expected giữ `Email này đã được đăng ký.` | — |
| CB_AUTH_TC_024 | V2 · EP | 27, 29 | Viết lại nhóm 2 (đều 8–20 ký tự, không dấu chấm): a `阮文英阮文英阮文` (8 chữ Hán) · b `Nguyen-Van Anh` · c `A B C D E F G H` · d `O'Neil-Smith Jr`. Bỏ cả 6 biến thể cũ. Tên scenario: *"Họ tên hợp lệ (nhóm 2): chữ Hán, nhiều từ, gạch nối, dấu nháy"*. Expected giữ | — |
| CB_AUTH_TC_025 | V2 · Business Rule | 30 | Thêm biến thể kiểm **gộp khoảng trắng liên tiếp**: a) `  Nguyen Van ` (giữ) · b) `  Nguyen   Van ` · c) `   Nguyen    Van   Anh  `. Đều chuẩn hoá thành tên hợp lệ → `Email này đã được đăng ký.`. Ghi chú: biến thể b, c **chưa build** (hiện `Nguyen  Van` bị `422`) | `@ChuaBuild` (b, c) |
| CB_AUTH_TC_026 | V2 · Validation | 28 | Đổi dữ liệu: a `Nguyen123` · b `Nguyen Van2` (thay `Van2`) · c `Nguyen_Van` · d `Nguyen@Van` · e `Nguyen, Van` · f `<b>x</b>` (giữ, 8 ký tự). Expected: hiện **`MSG-TÊN-KÝ-TỰ`**, không hiện thông báo chung, không hiện `Email này đã được đăng ký.` | `@ChuaBuild` (hiện chỉ có thông báo chung) |
| CB_AUTH_TC_027 | V2 · Validation | 29 | Bỏ biến thể a `Nguyen  Van` (nay được gộp, không còn lỗi — chuyển sang TC 025). Biến thể: a `'Nguyen Van` · b `-Nguyen Van` · c `Nguyen Van-` · d `Nguyen--Van` · e `Nguyen''Van` · f `Nguyen Van'`. Expected: `MSG-TÊN-KÝ-TỰ` (**giả định** thông báo định dạng dùng chung cho sai vị trí — AMB-AUTH-19 chưa nói riêng) | `@ChuaBuild` `@NeedsVerify` |
| CB_AUTH_TC_028 | V2 · Validation | 29 | Viết lại theo quy tắc *"mỗi phần phải có chữ cái"*: a `Nguyen - Van` · b `Nguyen ' Van` · c `- Nguyen Van`. Bỏ `a - b`, `. Who`, `Dr .Who` (ngắn / có dấu chấm). Expected: `MSG-TÊN-KÝ-TỰ` | `@ChuaBuild` (phần "mỗi phần có chữ cái" chưa build) |
| CB_AUTH_TC_029 | V2 · Validation | 28, 29 | **Đảo kết quả.** Scenario mới: *"Họ tên chứa dấu nháy cong hoặc dấu chấm bị từ chối"*. a `O’Brien Smith` (U+2019) · b `Dr. Nguyen` · c `Nguyen.Van` · d `Van Anh A.`. Expected: `MSG-TÊN-KÝ-TỰ`, không hiện `Email này đã được đăng ký.`. Bỏ ghi chú `ASM-AUTH-03`. Dấu nháy cong bị từ chối **đã đúng với hiện trạng** (a qua được); b, c, d chưa build | `@ChuaBuild` (b, c, d) |
| CB_AUTH_TC_033 | V2 · BVA | 34 | Expected: hiện **`MSG-MK-ĐỘ-DÀI`** thay vì thông báo chung; giữ dữ liệu `1234567`. Họ tên `Nguyen Van` (10) và email USER1 hợp lệ nên lỗi duy nhất là mật khẩu | `@ChuaBuild` |
| CB_AUTH_TC_034 | V2 · BVA | 34, 35 | Đổi tên: *"Mật khẩu ở biên độ dài hợp lệ (8 và 20 ký tự) được chấp nhận"*. a `12345678` (8) · b 20 ký tự (`a` lặp 20). **Bỏ biến thể c** (dán 73 ký tự) → TC mới "ô giới hạn ký tự" (mục 4) | — (a, b qua được hiện tại) |
| CB_AUTH_TC_042 | V3 · Security · V2 · Error Guessing | 28 | a `😀 Nguyen` (thay `😀 Van`) · b `Nguyen[Tab]Van` (giữ) · c `<script>x</script>` (18 ký tự, thay mã 25 ký tự). Expected: hiện `MSG-TÊN-KÝ-TỰ`; vẫn không chạy mã script; không hiện `Email này đã được đăng ký.` | `@ChuaBuild` |
| CB_AUTH_TC_037 | V2 · Business Rule | 39 | **Viết lại toàn bộ** (REQ-39 đổi nghĩa). Tên mới: *"Lỗi dữ liệu hiện thông báo riêng của ô sai, mỗi lần một thông báo"*. a) `/register` họ tên `Nguyen123`, email `abc`, mật khẩu `Pass@12345` → chỉ `MSG-TÊN-KÝ-TỰ` · b) `/register` họ tên `Nguyen Van`, email `a@bc.de` (7), mật khẩu `Pass@12345` → `Email phải từ 8 đến 20 ký tự.` · c) `/register` họ tên `Nguyen Van`, email USER1, mật khẩu 21 ký tự → `MSG-MK-ĐỘ-DÀI`. Bỏ phần "không ô nào tô viền lỗi / không `aria-invalid`" (REQ-39 cũ — kiểu hiển thị lỗi chưa đặc tả, gắn `@NeedsVerify`). Phần thứ tự kiểm tra tách sang TC mới (mục 4) | `@ChuaBuild` |

### 1c. Chưa sửa được — chờ thông tin

| TC ID | Vòng · Nhánh | Vì sao chưa sửa | Hành động trong APPLY |
|---|---|---|---|
| CB_AUTH_TC_011 | V2 · Validation | Email đăng nhập sai định dạng: nguyên văn thông báo chưa có (AMB-AUTH-22b, f). Assumption tạm: giữ thông báo chung | Giữ nguyên, thêm `@NeedsVerify` + ghi chú |
| CB_AUTH_TC_030 | V2 · Validation | Email đăng ký sai định dạng — như trên (AMB-AUTH-22b). Email `abc` (3 ký tự) cũng vi phạm độ dài nhưng **định dạng báo trước** | Giữ nguyên, thêm `@NeedsVerify` |
| CB_AUTH_TC_036 | V2 · Security | Mật khẩu chứa khoảng trắng — nguyên văn chưa có (AMB-AUTH-22c). Dữ liệu `Pass word1` (10), ` Password1`, `Password1 `, `Pass[Tab]word1` đều trong 8–20 → giữ | Giữ Expected hiện tại, thêm `@NeedsVerify`; bỏ chữ "theo REQ-AUTH-39" cũ |
| CB_AUTH_TC_002 | V1 · UI cơ bản | Gợi ý dưới ô Họ tên và Mật khẩu (`…dấu chấm…`, `Từ 8 đến 72 ký tự.`) sẽ đổi khi build, **chưa có chữ mới và chưa có ảnh mới** | **KHÔNG sửa**, gắn `@NeedsVerify`, ghi vào Delta TC List là `⏸️ chưa sửa` |
| CB_AUTH_TC_048 | V4 · Localization | Gợi ý EN `…dots…`, `8 to 72 characters.` — như TC 002 | **KHÔNG sửa**, `@NeedsVerify` |

### 1d. TC không đổi

001, 003, 004, 006, 007, 008, 013, 014, 015, 016, 017, 018, 020, 031, 032, 035, 038, 041, 043, 044, 045, 046, 047, 049, 050. (USER1/ADMIN trong `.env` đều trong 8–20 ký tự. 047 bước 4 và 049b chờ AMB-AUTH-22f nhưng không đổi theo Assumption.)

## 2. Tác động lan toả

- **Cột `Tags`:** thêm `@ChuaBuild` cho TC 021, 025 (b, c), 026, 027, 028, 029, 033, 037, 042 — các TC này sẽ **FAIL** tới khi dev xong, đúng quy ước đã có ở TC 018, 019, 036.
- **TC 022, 034, 023, 024:** nhóm "qua được" — vẫn PASS ở hiện trạng khi dữ liệu mới nằm trong 8–20 ký tự.
- **Không có TC bị Deprecated.** Không có REQ 🔴.
- **Số lượng TC:** 50 → 54 (thêm 4 TC ở mục 4). File nền tảng vẫn dưới ngưỡng tách (50 TC ở độ hạt GỘP) **nhưng chạm ngưỡng** — sau lần bổ sung kế tiếp (REQ-43, 44) sẽ vượt 50 → phải tách `parts/` theo ranh giới Vòng 2. Cần quyết định trước khi chạy `/generate-testcases-from-requirements`.
- **Ghi chú đầu file** (`Tài khoản`, `Quy ước`): sửa ví dụ email `auto_reg_<epoch>@example.com` → mẫu 20 ký tự; thêm `MSG-…` vào mục Quy ước.
- **Quy ước mục 2.2** ("Nếu không hợp lệ → hiện `Dữ liệu chưa hợp lệ…`"): đổi thành "hiện thông báo riêng của ô sai (REQ-AUTH-39)".

## 3. Mục cần mở evidence / gắn `@NeedsVerify`

| Mục | Lý do | Đề xuất |
|---|---|---|
| TC 002, 048 (V1 · gợi ý dưới ô) | Chữ mới chưa đặc tả, chưa có ảnh | Recon lại `/register` sau khi dev build, rồi sửa |
| TC 021, 027, 011, 012, 030, 036 | Nguyên văn thông báo thuộc AMB-AUTH-22 (a, b, c, f) | Chờ trả lời AMB-AUTH-22, hoặc chạy khi build để lấy nguyên văn |
| TC 037 | Kiểu hiển thị lỗi (viền, `aria-invalid`) chưa đặc tả | Không assert, ghi chú |

## 4. TC mới nằm TRONG phạm vi REQ 🟡 — nối tiếp dải (`CB_AUTH_TC_051` → `054`)

| TC ID (dự kiến) | REQ | Vòng · Nhánh | Nội dung (độ hạt GỘP) |
|---|---|---|---|
| CB_AUTH_TC_051 | 39, 28, 25 | V2 · Business Rule | **Thứ tự báo lỗi khi đăng ký** (Họ tên → Email → Mật khẩu): a) họ tên sai ký tự + email sai độ dài + mật khẩu sai độ dài → chỉ thấy `MSG-TÊN-KÝ-TỰ` · b) họ tên đúng + email `a@bc.de` (7) + mật khẩu 21 ký tự → chỉ thấy `Email phải từ 8 đến 20 ký tự.` · c) họ tên đúng + email USER1 + mật khẩu 7 ký tự → chỉ thấy `MSG-MK-ĐỘ-DÀI`. Tag `@ChuaBuild` |
| CB_AUTH_TC_052 | 39, 25, 28 | V2 · Business Rule | **Định dạng báo trước, độ dài báo sau trong cùng ô** (họ tên): a) `A1` (2 ký tự, có số) · b) `Van2` (4 ký tự, có số) · c) `😀` → đều hiện `MSG-TÊN-KÝ-TỰ`, **không** hiện `MSG-TÊN-ĐỘ-DÀI`. Tag `@ChuaBuild` `@NeedsVerify` |
| CB_AUTH_TC_053 | 26, 35 | V2 · BVA | **Ô nhập giới hạn số ký tự**: a) dán 21 chữ `A` vào ô Họ và tên → ô chỉ nhận 20 · b) dán 21 ký tự vào ô Mật khẩu → ô chỉ nhận 20. Thay cho biến thể c của TC 022 và 034. Hiện hệ thống nhận 100 / 72 ký tự → `@ChuaBuild` `@NeedsVerify` (dev có dùng giới hạn ở ô nhập hay không chưa đặc tả) |
| CB_AUTH_TC_054 | 26, 30, 35 | V3 · API | **Máy chủ từ chối dữ liệu quá độ dài, kể cả khi ô nhập chặn gõ** (Gap 1 của review cũ): a) đăng ký họ tên 21 ký tự → lỗi dữ liệu, trường `full_name` · b) mật khẩu 21 ký tự → trường `password` · c) họ tên `   ` (3 dấu cách) → trường `full_name`. Gọi API trực tiếp bằng email USER1. Mã HTTP chỉ ghi ở 🔧 (AMB-AUTH-21c bỏ qua). Tag `@TechCheck` `@ChuaBuild` |

## 5. Ngoài phạm vi workflow này

| REQ | Việc còn lại | Command |
|---|---|---|
| REQ-AUTH-44 (⚪ mới) | 5 TC đăng nhập: email sai độ dài · mật khẩu sai độ dài · cả hai ô sai (chỉ thấy thông báo Email) · bản EN · biên 8 và 20 hợp lệ | `/generate-testcases-from-requirements` (chế độ **BỔ SUNG**, nối tiếp `CB_AUTH_TC_055…`) |
| REQ-AUTH-43 (⚪ mới) | 2 TC đăng ký: email 7/21 ký tự bị từ chối; email 8/20 ký tự được chấp nhận (tạo tài khoản — RISK-AUTH-05; email 8 ký tự cần recon vì tên miền ngắn) | như trên |
| Review cũ (02-12-2026) | Tách TC 040 thành 3 TC API đúng loại phản hồi; sửa lỗi ghi nhãn ⏭️ ở index | `/review-testcases` FIX — chưa duyệt |

## 6. Cần bạn duyệt trước khi APPLY

1. **Mốc git:** `docs/testcases/auth/` chưa được commit → bạn commit trước (khuyến nghị) hay cho phép ghi đè không có bản đối chiếu?
2. **Giả định `MSG-TÊN-ĐỘ-DÀI`** = `Họ và tên phải từ 8 đến 20 ký tự.` — dùng tạm cho TC 021 (gắn `@NeedsVerify`) hay chờ AMB-AUTH-22(a)?
3. **4 TC mới 051–054** (mục 4) có nằm trong phạm vi duyệt không? (Chúng thuộc REQ 🟡 nên workflow này được phép thêm.)
4. **Đổi dữ liệu TC 042, 026** sang chuỗi ≥ 8 ký tự (không phụ thuộc thứ tự kiểm) — đồng ý?
