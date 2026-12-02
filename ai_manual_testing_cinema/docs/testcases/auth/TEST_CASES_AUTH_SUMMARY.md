# Test Cases — Đăng nhập · Đăng ký (`AUTH`) — Tổng hợp

> Index của module. **Không chứa dòng TC** — TC nằm ở file nền tảng bên dưới.
> Requirements: [REQUIREMENTS_AUTH_SUMMARY.md](../../requirements/auth/REQUIREMENTS_AUTH_SUMMARY.md) · Danh mục: [../README.md](../README.md)

| Thuộc tính | Giá trị |
|---|---|
| Hệ thống · Module | CineBook · `AUTH` (Đăng nhập · Đăng ký · Đăng xuất & phiên) |
| Chế độ sinh | QUICK · độ hạt **GỘP** · 02-12-2026 |
| Mức rủi ro · độ sâu | **Cao → Đầy đủ** (cổng vào mọi module khác; có Admin; liên quan phiên và tài khoản) |
| Dải TC ID | `CB_AUTH_TC_001` → `CB_AUTH_TC_054` (mã kế tiếp `CB_AUTH_TC_055`) |
| Quy mô | **54 TC · 131 biến thể** (Web 54) — gồm 16 TC `@ChuaBuild` (018, 019, 021, 025, 026, 027, 028, 029, 033, 036, 037, 042, 051–054) |
| REQ phủ | 41/43 REQ có hiệu lực. **REQ-AUTH-43, 44 chưa có TC** (⚪ mới theo ticket AUTH-VAL-20261202 — ngoài phạm vi DELTA, bổ sung bằng `/generate-testcases-from-requirements`). REQ-AUTH-17 Deprecated, không có TC |

## Bản đồ tài liệu

| Nền tảng | File | Số TC | Dải TC ID |
|---|---|---|---|
| Web (thuộc tính chung) | [web/test_cases_auth_web.md](web/test_cases_auth_web.md) | 54 | `CB_AUTH_TC_001` → `054` |
| Web · Vòng 1 — Smoke | [web/parts/part_01_web_smoke.md](web/parts/part_01_web_smoke.md) | 6 | `CB_AUTH_TC_001` → `006` |
| Web · Vòng 2 — Functional · 2.1 Đăng nhập · Đăng xuất · Phiên | [web/parts/part_02_web_dang-nhap-phien.md](web/parts/part_02_web_dang-nhap-phien.md) | 13 | `CB_AUTH_TC_007` → `019` |
| Web · Vòng 2 — Functional · 2.2 Đăng ký — Họ và tên · Email · Mật khẩu | [web/parts/part_03_web_dang-ky.md](web/parts/part_03_web_dang-ky.md) | 22 | `CB_AUTH_TC_020` → `038` + `051` → `053` |
| Web · Vòng 3 — Technical | [web/parts/part_04_web_technical.md](web/parts/part_04_web_technical.md) | 9 | `CB_AUTH_TC_039` → `046` + `054` |
| Web · Vòng 4 — Non-functional | [web/parts/part_05_web_non-functional.md](web/parts/part_05_web_non-functional.md) | 4 | `CB_AUTH_TC_047` → `050` |
| Mobile · API | Chưa có (chưa khảo sát REQ mobile/API của `AUTH`) | — | — |

Bộ TC **đã tách `parts/`** (54 TC vượt ngưỡng 50 ở độ hạt GỘP) theo ranh giới Vòng, TC ID giữ nguyên. Số TC của bảng trên là tổng 54; file `web/test_cases_auth_web.md` chỉ còn thuộc tính chung + bản đồ.

## Giả định (ASM)

| Mã | Giả định | Căn cứ · ảnh hưởng |
|---|---|---|
| ASM-AUTH-01 | Thử *họ tên / mật khẩu hợp lệ* bằng **email của `USER1`**: kết quả `Email này đã được đăng ký.` nghĩa là họ tên/mật khẩu đã qua kiểm tra; thông báo lỗi riêng của ô (hiện tại: `Dữ liệu chưa hợp lệ…`) nghĩa là bị từ chối | Cách khảo sát ở REQ-AUTH-25→36 (máy chủ kiểm dữ liệu trước rồi mới kiểm email trùng). Tránh tạo tài khoản rác (RISK-AUTH-05). TC 021–036 |
| ASM-AUTH-02 | Người đã đăng nhập mở `/login`, `/register` → về `/` | Assumption tạm của REQ-AUTH-21 (thống nhất AMB-AUTH-07). TC 018 `@ChuaBuild` |
| ASM-AUTH-03 | ~~Tên chấp nhận `O’Brien` (nháy cong), `Dr. Who`, `J. R`~~ **Bị thay thế 02-12-2026** (ticket `AUTH-VAL-20261202`): họ tên chỉ nhận chữ cái, khoảng trắng, `'`, `-`; dấu chấm và nháy cong bị từ chối | REQ-AUTH-28, 29. TC 029 đảo kết quả, `@ChuaBuild` cho phần dấu chấm |
| ASM-AUTH-04 | Mật khẩu có khoảng trắng bị từ chối; nguyên văn thông báo chờ AMB-AUTH-22c (tạm giữ thông báo chung) | AMB-AUTH-15 ✅ 02-12-2026. TC 036 `@ChuaBuild` `@NeedsVerify` |
| ASM-AUTH-05 | Khoá tài khoản: chỉ kiểm "lần 6 bị từ chối kể cả mật khẩu đúng"; không kiểm thông báo/thời gian/cách mở khoá | AMB-AUTH-14 ⏭️ bỏ qua. TC 019 `@ChuaBuild`, dùng tài khoản tự đăng ký riêng (RISK-AUTH-06) |
| ASM-AUTH-06 | **Không** assert chuỗi cảnh báo mặc định của Chrome (email sai định dạng, độ dài) và **không** assert mã của `POST /auth/logout` | Skill 4.3.6; AMB-AUTH-12 (`ERR_ABORTED` khi đo) |
| ASM-AUTH-07 | Ngày giờ trong dữ liệu mẫu dùng `<epoch>` (VD `1796169600`) để mỗi lần chạy sinh dữ liệu khác nhau, truy được về lần chạy | Quy tắc test data của dự án |

| ASM-AUTH-08 | Họ tên sai độ dài hiện `Họ và tên phải từ 8 đến 20 ký tự.` (nguyên văn **giả định** theo mẫu thông báo email/mật khẩu) | AMB-AUTH-22a chưa trả lời. TC 021, 052 `@NeedsVerify` |
| ASM-AUTH-09 | Email sinh mới ≤ 20 ký tự gồm `@miền`: `<2 ký tự tiền tố><6 ký tự base36 của epoch>@example.com` | REQ-AUTH-43, 44 (AMB-AUTH-17, 18). Tiền tố: `rg` 005 · `lk` 019 · `ap` 039 · `no` 009, 010, 012, 040 · `bt` 020 · `ay` 047 |

Đối chiếu evidence ↔ tài liệu: **không có mâu thuẫn** (8/8 ảnh khớp văn bản REQ), nên không phát sinh ASM do "ảnh thắng".

## Bảng Đối Soát Coverage (REQ ↔ TC)

| REQ | Trạng thái REQ | TC | Ghi chú |
|---|---|---|---|
| REQ-AUTH-01 | 🟢 | 001 | |
| REQ-AUTH-02 | 🟢 | 007 | 5 biến thể |
| REQ-AUTH-03 | 🟢 | 046 | `@TechCheck` |
| REQ-AUTH-04 | 🟢 | 003, 038, 039 | |
| REQ-AUTH-05 | 🟢 | 045 | |
| REQ-AUTH-06 | 🟢 | 004 | |
| REQ-AUTH-07 | 🟢 | 015 | |
| REQ-AUTH-08 | 🟢 | 013 | |
| REQ-AUTH-09 | 🟢 | 008, 040 | |
| REQ-AUTH-10 | 🟢 | 010, 040 | |
| REQ-AUTH-11 | 🟢 | 011 | 4 biến thể |
| REQ-AUTH-12 | 🟢 | 012, 040 | |
| REQ-AUTH-13 | 🟢 | 009 | |
| REQ-AUTH-14 | 🟢 | 014 | |
| REQ-AUTH-15 | 🟢 | 041 | 3 biến thể |
| REQ-AUTH-16 | 🟢 | 043 | `@TechCheck` |
| REQ-AUTH-17 | 🔴 Deprecated | — | ⚪ Đúng: REQ đã gỡ, không có TC active. Muốn đổi tài khoản phải đăng xuất (đã phủ ở TC 006, 018) |
| REQ-AUTH-18 | 🟢 | 006 | |
| REQ-AUTH-19 | 🟢 | 017 | |
| REQ-AUTH-20 | 🟡 | 016 | |
| REQ-AUTH-21 | 🟡 ⚪ chưa build | 018 | `@ChuaBuild` — FAIL tới khi dev xong |
| REQ-AUTH-22 | 🟢 | 044 | 4 biến thể |
| REQ-AUTH-23 | 🟢 | 002 | |
| REQ-AUTH-24 | 🟢 | 020 | 5 biến thể |
| REQ-AUTH-25 | 🟡 ⚪ chưa build | 021, 022, 040 | 021 `@ChuaBuild` |
| REQ-AUTH-26 | 🟡 ⚪ chưa build | 022, 053, 054 | 053, 054 `@ChuaBuild` |
| REQ-AUTH-27 | 🟡 | 023, 024 | 10 biến thể |
| REQ-AUTH-28 | 🟡 | 026, 029, 042 | 026, 029, 042 `@ChuaBuild` |
| REQ-AUTH-29 | 🟡 | 024, 027, 028, 029 | 027, 028, 029 `@ChuaBuild` |
| REQ-AUTH-30 | 🟡 | 025, 054 | 025 (b, c) `@ChuaBuild` |
| REQ-AUTH-31 | 🟢 | 030 | |
| REQ-AUTH-32 | 🟢 | 031, 040 | |
| REQ-AUTH-33 | 🟢 | 032 | |
| REQ-AUTH-34 | 🟢 | 033, 034 | 033 `@ChuaBuild` (thông báo riêng) |
| REQ-AUTH-35 | 🟡 ⚪ chưa build | 034, 053, 054 | 053, 054 `@ChuaBuild` |
| REQ-AUTH-36 | 🟡 | 035, 036 | 036 `@ChuaBuild` |
| REQ-AUTH-37 | 🟢 | 005, 039 | |
| REQ-AUTH-38 | 🟢 | 039 | |
| REQ-AUTH-39 | 🟡 ⚪ chưa build | 037, 051, 052 | `@ChuaBuild` |
| REQ-AUTH-43 | ⚪ chưa build | — | ⚠️ **Chưa có TC** — ngoài phạm vi DELTA → `/generate-testcases-from-requirements` (BỔ SUNG, `CB_AUTH_TC_055…`) |
| REQ-AUTH-44 | ⚪ chưa build | — | ⚠️ **Chưa có TC** — như trên |
| REQ-AUTH-40 | 🟢 | 048, 049, 050 | |
| REQ-AUTH-41 | 🟢 | 047 | |
| REQ-AUTH-42 | ⚪ chưa build | 019 | `@ChuaBuild` |

**Kết quả:** 41/43 REQ có hiệu lực có ≥ 1 TC; **2 REQ thiếu TC: REQ-AUTH-43, 44** (REQ mới theo ticket, chờ bổ sung).

**Phép thử chiều ngược (6b)** — TC mang ≥ 2 REQ, kiểm REQ nào chỉ còn mình TC đó:
| TC | REQ mang | REQ không có TC nào khác | Kết luận |
|---|---|---|---|
| 022 | 25, 26 | — | ✅ cả hai còn TC khác (25: 021, 040 · 26: 053, 054) |
| 024 | 27, 29 | — | ✅ cả hai còn TC khác (023 · 027, 028) |
| 029 | 28, 29 | — | ✅ cả hai còn TC khác |
| 034 | 34, 35 | — | ✅ cả hai còn TC khác (34: 033 · 35: 053, 054) |
| 039 | 04, 37, 38 | 38 | ✅ chỉ 1 REQ (04 còn 003, 038 · 37 còn 005) |
| 040 | 09, 10, 12, 25, 32 | — | ✅ cả năm còn TC khác |
| 053 | 26, 35 | — | ✅ 26: 022, 054 · 35: 034, 054 |
| 054 | 26, 30, 35 | — | ✅ 30: 025 · 26: 022, 053 · 35: 034, 053 |

Không TC nào gánh ≥ 2 REQ cùng thiếu chống lưng.

## Bảng Đối Soát Evidence

| Ảnh (`requirements/auth/web/evidence/`) | Đã mở | TC dùng làm căn cứ |
|---|---|---|
| `login_default_disabled_viewport.png` | ✅ | 001, 007 |
| `login_invalid_email_422_viewport.png` | ✅ | 011 |
| `login_wrong_credentials_401_viewport.png` | ✅ | 008, 009, 010 |
| `login_default_en_viewport.png` | ✅ | 048 |
| `register_default_disabled_viewport.png` | ✅ | 002, 020 |
| `register_invalid_name_422_viewport.png` | ✅ | 026 |
| `register_email_taken_409_viewport.png` | ✅ | 031 |
| `register_email_taken_en_viewport.png` | ✅ | 049 |

**Vùng chưa có ảnh trực tiếp** (REQ-03→08, 12, 14→22, 25→27, 29→31, 33→38, 41): căn cứ là AC đo từ DOM/network ghi trong requirements, đã chép nguyên văn vào TC. Không TC nào gắn `@NeedsVerify` vì mọi Expected đều có quan sát thực tế.
Chưa kiểm chứng: Họ tên chỉ toàn khoảng trắng (`   `) trên giao diện — chưa rõ nút Đăng ký có bật không (REQ-AUTH-30 chỉ đo ở mức máy chủ) → **không** có TC riêng, chờ recon.

## Phủ validation từng trường (đủ N/N mục)

| Trường | Mục đã kiểm | Mục không áp dụng (lý do) |
|---|---|---|
| Email — đăng nhập (6/7) | bắt buộc 007 · sai định dạng 011 · miền `.test` 012 · không phân biệt hoa/thường 013 · khoảng trắng 007d · ký tự lạ 011d | **giới hạn độ dài 8–20 (REQ-AUTH-44): ⏳ chưa có TC** — chờ bổ sung |
| Mật khẩu — đăng nhập (5/6) | bắt buộc 007 · sai 008 · ký tự đặc biệt/SQL 041 · che ký tự 046 · gửi bằng Enter 014 | **giới hạn độ dài 8–20 (REQ-AUTH-44): ⏳ chưa có TC** |
| Họ và tên — đăng ký (11/11) | bắt buộc 020 · độ dài min 021 · biên 8 và 20 → 022 · max 20 → 053, 054 · ký tự hợp lệ 023/024 · cấm ký tự 026/042 · dấu phân cách 027/028 · dấu chấm / nháy cong 029 · cắt và gộp khoảng trắng 025 · Unicode 023/024 · thông báo riêng và thứ tự 037, 051, 052 | — |
| Email — đăng ký (4/5) | bắt buộc 020 · sai định dạng 030 · trùng 031 · trùng không phân biệt hoa/thường 032 | **giới hạn độ dài 8–20 (REQ-AUTH-43): ⏳ chưa có TC** (chỉ có ở TC 037b, 051b như một phần của thông báo) |
| Mật khẩu — đăng ký (6/6) | bắt buộc 020 · min 8 → 033 · max 20 → 034, 053, 054 · không kiểm phức tạp 035 · khoảng trắng 036 · che ký tự 046 | — |

## Đối soát cột Automation

| Nền tảng | Yes | Partial | No | ⏸️ Hoãn |
|---|---|---|---|---|
| Web | 54 | 0 | 0 | 16 |

### Điều kiện cần chuẩn bị
| # | Điều kiện | Ai cấp | Trạng thái | TC phụ thuộc |
|---|---|---|---|---|
| 1 | Tài khoản `USER1`, `ADMIN` trong `.env` | Chủ dự án | ✅ Đã có | 003, 004, 006, 008, 013–017, 018, 031–036, 038, 039, 041, 043, 045 |
| 2 | Tài khoản tự đăng ký (không xoá được) — chấp nhận để dư tài khoản `<tiền tố><epoch>@example.com` (20 ký tự) trên môi trường local | Chủ dự án | ✅ Chấp nhận (RISK-AUTH-05) | 005, 019, 039 |
| 3 | Gọi API / đọc cookie, `localStorage`, thuộc tính DOM qua trình duyệt | Playwright (`page.evaluate`, `request`) | ✅ Đã có | `@TechCheck`: 005, 006, 008, 016, 037, 039, 040, 041, 043, 046, 047, 050 |
| 4 | Dev làm xong REQ-AUTH-21, 25, 26, 28, 29, 30, 35, 36, 39, 42 | Chủ dự án (Dev) | ⏳ Chưa build | 018, 019, 021, 025, 026, 027, 028, 029, 033, 036, 037, 042, 051, 052, 053, 054 |

### TC Partial · No · Hoãn
| TC ID | Nền tảng | Automation | Trục chặn | Điều kiện · lý do |
|---|---|---|---|---|
| CB_AUTH_TC_018 | Web | Yes · ⏸️ Hoãn | — | Chờ build REQ-AUTH-21 |
| CB_AUTH_TC_019 | Web | Yes · ⏸️ Hoãn | — | Chờ build REQ-AUTH-42; mỗi lần chạy phải tự đăng ký tài khoản mới |
| CB_AUTH_TC_021, 025, 026, 027, 028, 029, 033, 037, 042, 051, 052, 053, 054 | Web | Yes · ⏸️ Hoãn | — | Chờ build REQ-AUTH-25, 26, 28, 29, 30, 35, 39 (theo ticket `AUTH-VAL-20261202`) |
| CB_AUTH_TC_036 | Web | Yes · ⏸️ Hoãn | — | Chờ build REQ-AUTH-36 |

Thứ tự ưu tiên automate: (1) `@Smoke` 001–006 · (2) TC nhiều biến thể validation: 007, 011, 020, 023–028, 034–036 · (3) bảo mật 008, 010, 041–044 · (4) phần còn lại `@Regression`. Chưa có khung automation (xem master test plan).

## Đối soát loại kiểm thử — khung 4 vòng

| Vòng · Nhánh | Trạng thái | TC (số TC · biến thể) · lý do |
|---|---|---|
| V1 · UI cơ bản | ✅ | 001–002 (2 TC · 2) |
| V1 · Luồng chính (Smoke) | ✅ | 003–006 (4 TC · 4) |
| V2 · Required | ✅ | 007, 020 (2 TC · 10) |
| V2 · Validation (từng trường) | 🟡 | 011, 012, 021–036 (18 TC · 58). Đủ phía họ tên / mật khẩu đăng ký; **thiếu giới hạn độ dài email** (REQ-AUTH-43 đăng ký, REQ-AUTH-44 đăng nhập) — chưa có TC, xem bảng "Phủ validation từng trường" |
| V2 · EP · BVA | ✅ | 021, 022, 033, 034, 053 (5 TC · 10) |
| V2 · Business Rule | ✅ | 008–010, 013, 015, 018, 019, 025, 031, 032, 037, 051, 052 (13 TC · 24) — gồm thứ tự báo lỗi (REQ-AUTH-39) |
| V2 · State Transition | ✅ | 006, 017, 018 (3 TC · 6) — khách ↔ đã đăng nhập |
| V2 · Use Case | ✅ | 003, 005, 015 (3 TC · 3) |
| V2 · UI Behavior | ✅ | 007, 020 (nút bật/tắt) — đếm ở dòng Required |
| V2 · Error Guessing | ✅ | 038, 042 (2 TC · 4) |
| V2 · Decision Table | ➖ | Không có tổ hợp ≥ 3 điều kiện; nút bật/tắt đã gói trong bảng biến thể 007, 020 |
| V2 · Dependency | ➖ | Các trường của `AUTH` không phụ thuộc nhau; phụ thuộc module khác (phiên → `/tickets`) thuộc module `PROF` |
| V2 · Save/Edit/Delete | ➖ | `AUTH` không có chức năng sửa/xoá |
| V3 · Permission | ✅ | 018, 044, 045 (3 TC · 9) — Khách · User · Admin |
| V3 · Security | ✅ | 010, 019, 036, 040–043, 054 (8 TC · 21) |
| V3 · API | ✅ | 039, 040, 054 (3 TC · 10) — QA có quyền gọi API |
| V3 · Database | ⏭️ | Chưa xác nhận quyền truy vấn CSDL (README yêu cầu). Chủ dự án quyết 02-12-2026. Rà lại khi biết loại CSDL |
| V3 · Integration | ➖ | `AUTH` không tích hợp dịch vụ ngoài (không OTP, email, SSO) — xác nhận bởi requirements |
| V3 · Logging / Audit | ⏭️ | Chưa biết đường dẫn log; `AUTH` không có màn hình nhật ký. Chủ dự án quyết 02-12-2026. Rà lại khi biết đường dẫn log |
| V4 · Compatibility | ⏭️ | Chỉ Google Chrome theo master test plan. Chủ dự án quyết 02-12-2026. Rà lại khi mở rộng trình duyệt |
| V4 · Responsive | ⏭️ | Chưa khảo sát giao diện viewport hẹp, không có evidence. Chủ dự án quyết 02-12-2026. Rà lại khi recon thiết bị |
| V4 · Accessibility | ✅ | 047 (1 TC · 1) |
| V4 · Performance | ⏭️ | Chưa có ngưỡng thời gian. Chủ dự án quyết 02-12-2026. Rà lại khi có yêu cầu hiệu năng |
| V4 · Localization (VI/EN) | ✅ | 048–050 (3 TC · 6) |
| V4 · Regression | ➖ | Chưa có bug đã đóng cần chống quay lại |
| V4 · Reliability (mất mạng, hết phiên) | ⏭️ | Chưa có đặc tả hành vi (AMB-AUTH-09 bỏ qua). Chủ dự án quyết 02-12-2026. Rà lại khi có đặc tả |
| V4 · E2E | ✅ | 005 → 006 → 003; 015 (4 TC) — đã tính ở Use Case |

Tổng: **54 TC · 131 biến thể** — V1 6 TC · 6 · V2 35 TC · 94 · V3 9 TC · 24 · V4 4 TC · 7.

## Rà soát đặc tính chất lượng (ISO/IEC 25010:2023)

| # | Đặc tính | Trạng thái | TC · lý do · người chịu trách nhiệm |
|---|---|---|---|
| 1 | Functional suitability | ✅ | 003–038 |
| 2 | Performance efficiency | ⏭️ | Chưa có ngưỡng — Chủ dự án, rà lại khi có yêu cầu |
| 3 | Compatibility | ⏭️ | Chỉ Chrome — Chủ dự án |
| 4 | Interaction capability (khả dụng · trợ năng) | ✅ | 001, 002, 047–050 |
| 5 | Reliability | ⏭️ | Chưa có đặc tả mất mạng/hết phiên — Chủ dự án |
| 6 | Security | ✅ | 008, 010, 019, 036, 040–044 |
| 7 | Maintainability | ➖ | Không kiểm bằng TC chức năng — Chủ dự án (rà soát mã) |
| 8 | Flexibility | ➖ | Web local tạm thời, không cài đặt/di chuyển — Chủ dự án |
| 9 | Safety | ➖ | Không phải hệ thống an toàn sinh mạng — Chủ dự án |

0 ô 🔴.

## Nhật ký thay đổi

| Ngày | Thay đổi | Mốc git trước khi sửa |
|---|---|---|
| 02-12-2026 | Sinh mới bộ TC `AUTH` × web bằng `/generate-testcases-from-requirements` (GỘP): 50 TC · 119 biến thể, phủ 41/41 REQ có hiệu lực. Mã kế tiếp `CB_AUTH_TC_051` | Bộ mới — không có bản trước |
| 02-12-2026 | Ticket `AUTH-VAL-20261202` (`/update-testcases-from-impact` APPLY): **sửa** TC 002, 005, 009, 010, 011, 012, 019, 021–030, 033, 034, 036, 037, 039, 040, 042, 048 (dữ liệu email ≤ 20 ký tự; họ tên 8–20 ký tự, chỉ chữ cái · khoảng trắng · `'` · `-`; mật khẩu 8–20; thông báo riêng từng ô; TC 029 đảo kết quả; TC 037 viết lại) · **rút ngắn email** TC 020, 047 · **thêm** TC 051–054 · gắn `@ChuaBuild` / `@NeedsVerify` · TC 002, 048 chưa sửa (chờ chữ gợi ý mới). Không TC nào Deprecated. REQ-AUTH-43, 44 chưa có TC. Kế hoạch: [impact_plan_AUTH-VAL-20261202.md](impact/impact_plan_AUTH-VAL-20261202.md) · kết quả: [delta_tc_AUTH-VAL-20261202.md](impact/delta_tc_AUTH-VAL-20261202.md) | `web/test_cases_auth_web.md` — **chưa có trong git** (user duyệt ghi đè 02-12-2026) |
| 02-12-2026 | Tách `web/test_cases_auth_web.md` thành 5 file `web/parts/` theo Vòng (001–006 · 007–019 · 020–038 + 051–053 · 039–046 + 054 · 047–050). Không đổi TC ID, không đổi nội dung TC | Cùng mốc: file chưa có trong git |
| 02-12-2026 | Cập nhật theo kết quả chạy [run_1796224418](../../executions/auth/web/run_1796224418/execution_report.md): TC 002 — Expected gợi ý đổi sang `…8–20 ký tự.` / `Từ 8 đến 20 ký tự.`, gỡ `@NeedsVerify`. TC 011 — dữ liệu biến thể a, b đổi `abc`, `abc@` → `abcdefgh`, `abcdefg@` (≥ 8 ký tự, qua kiểm độ dài REQ-AUTH-44), giữ `@NeedsVerify` (chờ AMB-AUTH-22b). Không đổi TC ID | Cùng mốc: file chưa có trong git |
