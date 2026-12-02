# Master Test Plan — CineBook · Release 1.0

## Kiểm soát tài liệu

### Thông tin tài liệu

| | |
|---|---|
| Mã tài liệu | `test_plan_release_1.0` |
| Phiên bản tài liệu | v1.0 |
| Trạng thái | 🟨 Draft — còn 12 ô chờ thông tin |
| Mức phân loại | ❓ Chờ Chủ dự án |
| Ngày lập | 02-12-2026 |
| Ngày hiệu lực | — (chưa duyệt) |
| Người lập | Chủ dự án (vai trò trưởng nhóm QA) |
| Người review | ❓ Chờ Chủ dự án |
| Người phê duyệt | Chủ dự án (QA Lead kiêm Product Owner) — chữ ký ở mục 11 |
| Hệ thống · Build | CineBook (website đặt vé xem phim, React + API `/api/v1`) · ❓ build/phiên bản |
| Phiếu đầu vào | `docs/test-plans/test_plan_release_1.0.input.yaml` (bản lưu của `plans/master-test-plan/test_plan.config.yaml`) |
| Cấu trúc tài liệu | Biên soạn **theo cấu trúc** ISO/IEC/IEEE 29119-3 — Test Plan · phủ đủ nội dung điển hình của ISTQB CTFL v4.0 mục 5.1.1 · ánh xạ ở mục 12 |

> **Trạng thái hợp lệ:** 🟨 Draft → 🟦 Chờ duyệt → 🟩 Đã duyệt → ⬛ Hết hiệu lực.

> **Ô còn treo (12)** — tất cả do **Chủ dự án** trả lời:
> - **1.** Phiên bản/build của đợt (Kiểm soát tài liệu · 5.1)
> - **2.** Mức phân loại tài liệu (Kiểm soát tài liệu)
> - **3.** Người review plan (Kiểm soát tài liệu)
> - **4.** Mọi ngày mốc: duyệt kế hoạch, hoàn tất viết TC, môi trường sẵn sàng, bắt đầu thực thi, code freeze, hồi quy, báo cáo tổng hợp, phát hành (7.1)
> - **5.** Tần suất và ngày gửi báo cáo tiến độ (7.1)
> - **6.** Duyệt 3 mục tiêu do agent đề xuất ở 1.1
> - **7.** Loại phi chức năng chưa quyết định: tương thích · khả năng truy cập · khả dụng · độ tin cậy và phục hồi (3.2.1)
> - **8.** Thời hạn phản hồi/sửa lỗi theo Severity (9.4)
> - **9.** Duyệt mức Khả năng/Ảnh hưởng rủi ro dự án do agent đề xuất (8.1)
> - **10.** Cách che dữ liệu — không áp dụng (đã khai không có dữ liệu thật); mục này chỉ nhắc xác nhận lại nếu sau này nạp dữ liệu thật (5.2)
> - **11.** Xác nhận mức độc lập `tác giả tự kiểm thử` (agent suy ra từ việc chủ dự án vừa viết ứng dụng vừa kiểm thử) (3.4)
> - **12.** Đối chiếu lại tên mục 29119-3 ở 12.1 với bản chuẩn trước khi đem đi audit

### Lịch sử thay đổi

| Phiên bản | Ngày | Người sửa | Mục thay đổi | Nội dung | Người duyệt |
|---|---|---|---|---|---|
| v1.0 | 02-12-2026 | Chủ dự án | Toàn bộ | Lập mới | ❓ |

---

## 1. Mục tiêu & Cơ sở kiểm thử

### 1.1 Mục tiêu kiểm thử

> Phiếu để trống → các mục tiêu dưới là **đề xuất của agent, chờ duyệt**.

| # | Mục tiêu | Đo bằng |
|---|---|---|
| O1 | Xác nhận đăng nhập, đăng ký, đăng xuất và giữ phiên của AUTH × web hoạt động đúng đặc tả (42 REQ) | Tiêu chí ra #3, #4, #7 |
| O2 | Mọi REQ mức Critical của AUTH có ít nhất 1 TC PASS | Tiêu chí ra #6 |
| O3 | Không còn bug Critical đang mở ở AUTH trước khi coi đợt này hoàn tất | Tiêu chí ra #1 |

### 1.2 Cơ sở kiểm thử (Test basis)

| Tài liệu | Phiên bản / ngày cập nhật | Module | Ghi chú |
|---|---|---|---|
| [REQUIREMENTS_AUTH_SUMMARY.md](../requirements/auth/REQUIREMENTS_AUTH_SUMMARY.md) + [requirements_auth_web.md](../requirements/auth/web/requirements_auth_web.md) | Nhật ký thay đổi 02-12-2026 (2 lần delta) | AUTH | 42 REQ (🟢35 · 🟡5 · 🔴1 · ⚪1) · 0 AMB ❓ treo (AMB-14, 16 bỏ qua) |
| `docs/requirements/_discovery/system_map.md` | 02-12-2026 | Toàn hệ thống | Bản đồ 12 module |

> Cơ sở đổi giữa đợt → `/update-requirements-from-ticket` rồi tăng phiên bản plan.

## 2. Phạm vi

### 2.1 Trong phạm vi

| Module | Prefix | Nền tảng | Số REQ | Số TC hiện có | Đã từng chạy? | Ghi chú |
|---|---|---|---|---|---|---|
| Đăng nhập · Đăng ký | `AUTH` | web | 42 (5 REQ chưa build: 21, 28, 29, 36, 42 · 1 Deprecated: 17) | 0 | Chưa | Chưa có TC, chưa có thực thi, chưa có RTM |

**REQ cần quyết định lại:** không có (phiếu `Đưa lại REQ bị loại vì môi trường: không`; môi trường local riêng, không REQ nào bị loại vì môi trường).

### 2.2 NGOÀI phạm vi (out of scope)

| Không kiểm thử | Lý do | Ai chịu trách nhiệm | Nguồn quyết định |
|---|---|---|---|
| 11 module còn lại: HOME · MOVIE · SHOW · BOOK · PAY · CONC · LOOKUP · PROF · DASH · USER · CHKIN | Chưa khảo sát, chưa có REQ/TC | Đợt sau | Chủ dự án, 02-12-2026 |
| Nền tảng mobile và API của AUTH | Chưa khảo sát; phiếu: `Cách chạy mobile/API: ngoài phạm vi` | Đợt sau | Chủ dự án, 02-12-2026 |
| Kiểm thử hiệu năng | Phiếu `Hiệu năng: không` | — | Chủ dự án |
| Kiểm thử bảo mật chuyên sâu | Phiếu `Bảo mật chuyên sâu: không` (chỉ kiểm các hành vi bảo mật có REQ, vd. REQ-AUTH-42, 16) | — | Chủ dự án |
| Nghiệm thu (UAT) | Phiếu: không có UAT | — | Chủ dự án |
| Tích hợp liên module | Đợt chỉ có một module | Đợt sau | Chủ dự án |
| Cấp độ Component và Component integration | Thuộc phía phát triển | Chủ dự án (vai trò Dev) | Phiếu |
| AMB-AUTH-05, 09, 14, 16 (đã bỏ qua) và các vùng ngoài REQ | Bỏ qua theo xác nhận 02-12-2026 | — | Chủ dự án, 02-12-2026 |
| Ô `➖` bảng ISO/IEC 25010 · Vùng loại khỏi phạm vi của `system_map.md` | Chưa có bộ TC nào nên chưa có bảng 25010 | — | — |

> Phạm vi đã thống nhất với Chủ dự án ngày 02-12-2026. Thay đổi phải cập nhật tài liệu và tăng phiên bản.

### 2.3 Giả định & Ràng buộc

| Loại | Nội dung | Ảnh hưởng tới kiểm thử | Nguồn |
|---|---|---|---|
| Ràng buộc | Một người đảm nhiệm mọi vai trò | Không có review chéo, năng lực thấp | Phiếu |
| Ràng buộc | Web chạy local tạm thời, không dùng lâu dài (AMB-AUTH-14, 16 bỏ qua vì lý do này) | Không đầu tư đặc tả vượt mức cần | Xác nhận 02-12-2026 |
| Giả định | Môi trường local riêng, không dùng chung | Được tạo dữ liệu test, được chạy TC phá huỷ | README docs |
| Giả định | 5 REQ chưa build (21, 28, 29, 36, 42) sẽ được làm trước khi chạy TC liên quan | Nếu chưa build, TC FAIL không tính là lỗi mới | Impact Report 02-12-2026 |
| Ràng buộc | Không xoá được tài khoản test qua giao diện | Dữ liệu test tích tụ — dọn tay | RISK-AUTH-05 |
| Giả định | Quy ước test data: email `@example.com`, họ tên chỉ chữ cái (`@auto.test` và chữ số bị server từ chối) | Phải ghi vào cách sinh dữ liệu | RISK-AUTH-04 |
| Ràng buộc | Chưa có project automation, chưa có CI | Phải dựng framework trước khi automate | Repo |

### 2.4 Các bên liên quan & Giao tiếp

| Bên | Vai trò trong đợt | Liên quan tới kiểm thử | Nhận gì | Tần suất | Kênh |
|---|---|---|---|---|---|
| Chủ dự án | QA Lead · kiểm thử viên · tự động hoá · Product Owner · người phân loại lỗi | Làm mọi việc | Kế hoạch · báo cáo tiến độ · báo cáo tổng hợp · báo cáo lỗi | Khi có báo cáo | Repo |

**Mẫu tài liệu dùng trong đợt:**

| Tài liệu | Mẫu | Workflow sinh |
|---|---|---|
| Test case | Mẫu của `skills-rbt-manual-testing` | `/generate-testcases-manual-rbt` |
| Execution report | Mẫu của `skills-manual-test-executor` | `/execute-test-cases` |
| Bug report | Mẫu của `skills-bug-reporter` | `/create-bug-report` |
| Báo cáo tiến độ | Mẫu của `skills-test-progress-reporter` | `/generate-test-progress-report` |
| Báo cáo tổng hợp | Mẫu của `skills-test-summary-reporter` | `/generate-test-summary-report` |

## 3. Chiến lược kiểm thử (Test approach)

### 3.1 Cấp độ kiểm thử

| Cấp độ | Trong đợt? | Ai thực hiện | Tiêu chí vào/ra |
|---|---|---|---|
| Component (unit) | ❌ ngoài phạm vi QA | Chủ dự án (vai trò Dev) | Theo quy trình Dev |
| Component integration | ❌ | Chủ dự án (vai trò Dev) | Theo quy trình Dev |
| System | ✅ | QA | Bộ chung mục 4 |
| System integration | ✅ | QA | Bộ chung mục 4 |
| Acceptance (UAT) | ❌ ngoài phạm vi | — | — |

### 3.2 Loại kiểm thử

| Loại test | Nền tảng | Có làm? | Cách làm | Ghi chú |
|---|---|---|---|---|
| Kiểm thử chức năng | Web | ✅ | Manual theo TC — `/execute-test-cases` | AUTH |
| Kiểm thử chức năng | Mobile · API | ❌ | Ngoài phạm vi | Phiếu |
| Regression | Web | ✅ | Manual + automation Playwright | Ngày hồi quy chưa có (❓ ở 7.1) |
| Retest bug | Web | ✅ | `/retest-fixed-bugs` | Critical/Major chạy mode FULL |
| Tích hợp cross-module | — | ❌ | Chỉ một module | |
| Automation | Web | ✅ | `/generate-automation-framework` → `/generate-automation-web` | Chưa có project automation |
| Vòng 3 — kỹ thuật | Web | Theo *Năng lực kiểm thử của QA* | Gọi API: ✅ · CSDL/log/tích hợp: ⚠️ chưa kiểm chứng | Cần để kiểm REQ-AUTH-42, 38 |
| Hiệu năng · Bảo mật chuyên sâu | — | ❌ | Phiếu `không` | Xem 2.2 |

**Tỷ trọng thủ công / tự động:** Chạy manual toàn bộ TC AUTH trên web · automate bộ Smoke và regression của AUTH bằng Playwright (3.7). **Thứ tự ưu tiên thực thi:** theo rủi ro sản phẩm (8.2): Story 01 → 03 → 02 → 04 (theo `REQUIREMENTS_AUTH_SUMMARY.md`).

#### 3.2.1 Kiểm thử phi chức năng

| Loại | Có làm? | Mục tiêu đo | Ngưỡng chấp nhận | Cách làm · công cụ | Môi trường | Ai thực hiện | TC đã có |
|---|---|---|---|---|---|---|---|
| Hiệu năng | ❌ | — | — | Ngoài phạm vi (2.2) | — | — | 0 |
| Bảo mật | ❌ chuyên sâu | — | — | Chỉ kiểm hành vi có REQ (khoá tài khoản REQ-AUTH-42; phiên không lộ REQ-AUTH-16) | — | Chủ dự án | 0 |
| Tương thích | ❓ | ❓ | ❓ | ❓ | ❓ | ❓ | 0 |
| Khả năng truy cập | ❓ | ❓ | ❓ | ❓ (REQ-AUTH-41 có phần trợ năng cơ bản) | ❓ | ❓ | 0 |
| Khả dụng | ❓ | ❓ | ❓ | ❓ | ❓ | ❓ | 0 |
| Độ tin cậy & phục hồi | ❓ | ❓ | ❓ | ❓ | ❓ | ❓ | 0 |

> Bốn ô ❓: phiếu để trống (chưa quyết định) — ghi vào danh sách treo, agent **không tự đặt ngưỡng**.

### 3.3 Kỹ thuật thiết kế test

Module chưa có TC → xác định khi sinh TC (`/generate-testcases-manual-rbt` dùng khung 4 vòng Smoke → Functional → Technical → Non-functional).

### 3.4 Mức độc lập của kiểm thử

| | |
|---|---|
| Mức độ | Tác giả tự kiểm thử *(agent suy ra, chờ xác nhận — ô treo 11)* |
| Thể hiện ở đâu | Chủ dự án vừa viết ứng dụng vừa kiểm thử, không có đội QA riêng |
| Giới hạn | Độc lập thấp nhất: dễ bỏ sót lỗi do thiên kiến của tác giả. Giảm nhẹ: TC dựa trên tài liệu requirements do khảo sát độc lập, không dựa trên mã nguồn |

### 3.5 Retest & Regression

- Bug đã fix → `/retest-fixed-bugs`: Critical/Major chạy mode **FULL**, Minor/Trivial chạy mode RETEST
- Mỗi build mới → chạy bộ Smoke trước khi thực thi tiếp
- Regression trước khi kết thúc đợt → bộ regression AUTH (manual + automation)

### 3.6 Chỉ số theo dõi

| Nhóm | Chỉ số | Nguồn | Dùng để |
|---|---|---|---|
| Tiến độ kiểm thử | TC đã viết / đã review · đã chạy / chưa chạy · PASS · FAIL · BLOCKED | `docs/testcases/` · `execution_report.md` | Báo cáo tiến độ · tiêu chí ra #3, #4, #5, #7 |
| Tiến độ dự án | Công sức thực tế (chưa có ước lượng để so — 7.2) | Báo cáo tiến độ | — |
| Lỗi | Bug mới / đã fix / đang mở theo Severity · regression phát sinh | `docs/bugs/` | Tiêu chí ra #1, #2 |
| Độ phủ | REQ có TC · REQ Critical có TC PASS | `docs/traceability/` | Tiêu chí ra #6 |
| Rủi ro | Trạng thái từng rủi ro ở 8.1 | Báo cáo tiến độ | Kiểm soát rủi ro |

### 3.7 Chiến lược tự động hoá

| | |
|---|---|
| Mục tiêu | Rút thời gian regression của AUTH × web |
| Hiện trạng | **Chưa có** project automation, chưa có pipeline (đọc từ repo ngày 02-12-2026) |
| Tầng kiểm thử (kim tự tháp) | Chỉ tầng UI (Playwright); unit và API ngoài phạm vi — CTFL v4.0 mục 5.1.6: UI ít test, chậm, dễ vỡ |
| Tiêu chí chọn TC để tự động | ❓ phiếu trống; đề xuất: Priority High · lặp mỗi build · kết quả ổn định · không cần mắt người đánh giá |
| Framework · report | Playwright + TypeScript + Allure report · output trong `reports/` |
| Hệ thống CI | Không có — chạy tay trên máy local |
| Người bảo trì | Chủ dự án |

**Phạm vi:**

| Tự động | Không tự động | Lý do không tự động |
|---|---|---|
| Bộ Smoke AUTH × web · TC Priority High của bộ regression | ❓ phiếu trống | — |

**Kích hoạt chạy:**

| Bộ chạy | Khi nào | Môi trường | Ai xem kết quả | Fail thì |
|---|---|---|---|---|
| Smoke | Chạy tay | Local | Chủ dự án | Chặn thực thi manual — tiêu chí tạm dừng 4.3 |
| Regression | Chạy tay | Local | Chủ dự án | Phân loại bằng `/run-and-fix-tests` — không sửa test để né bug |

**Nguyên tắc:**
- Script chỉ xong khi đạt Definition of Done của `CLAUDE.md` — PASS ổn định ≥ 2 lần liên tiếp, đủ Allure metadata và screenshot
- Kết quả automation **báo riêng**, không cộng vào pass rate manual (tiêu chí ra #3, #4)
- Test chập chờn → `/analyze-flaky-tests` · UI đổi → `/heal-locators` · yêu cầu đổi → `/update-automation-from-impact`
- Dựng framework (`/generate-automation-framework`) là việc phải làm trước, chưa có ước lượng công sức (7.2)

## 4. Tiêu chí Vào / Ra

### 4.1 Tiêu chí VÀO (Entry)

| # | Nhóm | Điều kiện | Trạng thái (02-12-2026) |
|---|---|---|---|
| 1 | Nguồn lực | Nhân lực đã phân công, đủ cho mọi cặp module × nền tảng | ✅ 1 người, 1 cặp AUTH × web |
| 2 | Nguồn lực | Môi trường test sẵn sàng, có dữ liệu nền | ✅ Local chạy được (khảo sát 02-12-2026) |
| 3 | Nguồn lực | Tài khoản test đủ mọi vai trò trong phạm vi | ✅ Guest · User ×2 · Admin (trong `.env`) |
| 4 | Nguồn lực | Công cụ sẵn sàng: quản lý bug · quản lý kết quả · automation | ⚠️ Bug/kết quả: markdown ✅ · automation: ❌ chưa có project |
| 5 | Nguồn lực | Ngân sách đã duyệt | ➖ Không có ngân sách riêng |
| 6 | Testware | Tài liệu requirements của mọi cặp trong phạm vi đã có | ✅ AUTH × web |
| 7 | Testware | AMB 🔴 đã giải đáp hoặc người duyệt chấp nhận treo | ✅ Không còn AMB ❓ (14, 16 bỏ qua có chủ đích) |
| 8 | Testware | Test case đã viết và đã review | ❌ Chưa viết (dự kiến: ❓ ngày) |
| 9 | Chất lượng ban đầu | Build đã deploy và truy cập được | ✅ `http://localhost:5173` |
| 10 | Chất lượng ban đầu | Smoke test đã pass | ❌ Chưa có TC Smoke |
| 11 | Chất lượng ban đầu | (mobile) bản build app cài được | ➖ Không áp dụng |
| 12 | Chất lượng ban đầu | (API) snapshot spec khớp build | ➖ Không áp dụng |

### 4.2 Tiêu chí RA (Exit)

| # | Tiêu chí | Ngưỡng |
|---|---|---|
| 1 | Bug **Critical** đang mở | **0** |
| 2 | Bug **Major** đang mở | 0, hoặc có workaround được PM chấp nhận bằng văn bản |
| 3 | Pass rate TC **Priority High** | **≥ 95%** |
| 4 | Pass rate toàn bộ TC đã chạy | ≥ 90% |
| 5 | Tỷ lệ **BLOCKED** | ≤ 5% |
| 6 | REQ mức Critical có ít nhất 1 TC **PASS** | 100% |
| 7 | Module trong phạm vi release đã có TC và đã chạy — tính trên **từng cặp module × nền tảng** | 100% |

**Tiêu chí bổ sung của dự án:** không có (phiếu trống).

> **Kết quả checklist** (`/generate-checklist-test`): #3 · #4 · #5 · #7 chỉ tính trên **bộ TC**; #6 nhận mục checklist PASS **chỉ** cho REQ chưa có TC nào; cặp module × nền tảng chỉ có checklist thì #7 **chưa đạt**. Luật đầy đủ: `skills-test-summary-reporter`, mục *Kết quả checklist trong các tiêu chí*.

☑ Bộ mặc định  ☐ Bộ mặc định + bổ sung  ☐ Bộ tiêu chí riêng

> ⚠️ Dừng kiểm thử khi hết thời gian hoặc ngân sách chỉ hợp lệ khi **Chủ dự án** đã xem xét và chấp nhận bằng văn bản rủi ro phát hành. Báo cáo tổng hợp khi đó ghi rõ tiêu chí chưa đạt và ai chấp nhận — không chấm lại thành "Đạt". Vì chỉ có một người, nên người chấp nhận và người thực hiện trùng nhau: **ghi lại bằng văn bản** là bắt buộc.

### 4.3 Tiêu chí TẠM DỪNG (Suspension) & tiếp tục

**Tạm dừng khi:** môi trường sập > 4 giờ · build lỗi không đăng nhập được · > 30% TC BLOCKED cùng một nguyên nhân · phát hiện bug Critical chặn luồng chính.

**Tiếp tục khi:** nguyên nhân đã xử lý, có build mới và đã chạy lại smoke.

> Ngưỡng là đề xuất của agent — **đã xác nhận** (phiếu `Dùng ngưỡng tạm dừng đề xuất: có`).

## 5. Môi trường, Dữ liệu & Công cụ

### 5.1 Môi trường kiểm thử

| | |
|---|---|
| Môi trường | Local riêng trên máy Chủ dự án — URL lưu ở `.env`, không ghi vào tài liệu này |
| Dùng chung với đội khác? | Không — được tạo/sửa/xoá dữ liệu test |
| Khác môi trường đã khảo sát? | Không — cùng môi trường local |
| Web — trình duyệt | Google Chrome |
| Người dựng · ngày sẵn sàng | Chủ dự án · đã sẵn sàng |

### 5.2 Quản lý dữ liệu kiểm thử

| | |
|---|---|
| Dữ liệu nền | 1 Admin + 2 User (`USER1`, `USER2`) trong `.env`; phim và suất chiếu có sẵn trong ứng dụng |
| Nguồn dữ liệu | Nạp sẵn + tự sinh khi chạy |
| Tài khoản test | Guest · User · Admin — mật khẩu ở `.env` |
| Dữ liệu thật của khách hàng | Không |
| Quy tắc sinh dữ liệu | Random + traceable (`CLAUDE.md` mục 7); email `@example.com`, họ tên chỉ chữ cái (RISK-AUTH-04) |
| Dọn dữ liệu sau khi chạy | Có — dọn tay (ứng dụng chưa có chức năng xoá tài khoản, RISK-AUTH-05). Hiện có 1 tài khoản `auto_register_…@example.com` từ lần khảo sát |
| Làm mới dữ liệu nền | ❓ chưa khai |
| Người cung cấp | Chủ dự án |

### 5.3 Công cụ

| Mục đích | Công cụ | Ghi chú |
|---|---|---|
| Quản lý lỗi | File markdown trong repo (`docs/bugs/`) | **Nguồn chính khi lệch:** repo |
| Quản lý kết quả kiểm thử | File markdown trong repo (`docs/executions/`) | |
| Tự động hoá | Playwright + TypeScript + Allure | Chi tiết ở 3.7 |
| CI | Không có | |
| Khác | — | |

## 6. Nhân lực & Phân công

| Vai trò | Người | Module × nền tảng phụ trách | Ghi chú |
|---|---|---|---|
| Trưởng nhóm QA | Chủ dự án | Toàn bộ | |
| Kiểm thử viên | Chủ dự án | AUTH × web | |
| Tự động hoá | Chủ dự án | AUTH × web | |

**Nhu cầu đào tạo:** không khai · **Nhu cầu tuyển thêm:** không.

## 7. Lịch trình, Ước lượng & Ngân sách

### 7.1 Lịch trình & Mốc

> Phiếu chưa có lịch cố định — mọi ngày là ❓ (ô treo 4, 5).

| Mốc | Ngày | Điều kiện hoàn thành |
|---|---|---|
| Duyệt plan | ❓ | Mục 11 có chữ ký |
| Hoàn tất viết & review TC | ❓ | Đủ từng nền tảng |
| Môi trường sẵn sàng | ✅ đã sẵn sàng | Tiêu chí vào #2, #3 |
| Bắt đầu thực thi | ❓ | Đạt toàn bộ tiêu chí vào 4.1 |
| Báo cáo tiến độ | ❓ tần suất | `/generate-test-progress-report` — slug `release_1.0` |
| Code freeze | ❓ | |
| Regression | ❓ | |
| UAT | — không có | |
| Báo cáo tổng hợp | ❓ | `/generate-test-summary-report` — slug `release_1.0` |
| Release | ❓ | |

### 7.2 Ước lượng công sức

| | |
|---|---|
| Kỹ thuật | Không ước lượng (phiếu: `không ước lượng`) |
| Giả định | Chưa có số liệu để ước lượng · AUTH có 42 REQ, chưa có TC · không tính thời gian sửa bug |

Không tính đối chiếu năng lực vì chưa có lịch lẫn ước lượng — đưa vào rủi ro 8.1.

### 7.3 Ngân sách

Không có ngân sách riêng — chi phí nằm trong ngân sách dự án.

## 8. Rủi ro

### 8.1 Rủi ro DỰ ÁN & biện pháp

> Khả năng / Ảnh hưởng là **đề xuất của agent** — chờ duyệt (ô treo 9).

| # | Nhóm | Rủi ro | Khả năng | Ảnh hưởng | Biện pháp | Nguồn phát hiện |
|---|---|---|---|---|---|---|
| PR-01 | Tổ chức | Không có lịch và không có ước lượng → không biết trễ | Cao | Trung bình | Đặt lịch và ước lượng sau khi có TC | Phiếu |
| PR-02 | Con người | Một người làm mọi vai trò, độc lập thấp — bỏ sót lỗi | Cao | Cao | TC dựa tài liệu khảo sát, không dựa mã nguồn; ghi rõ giới hạn trong báo cáo | 3.4 |
| PR-03 | Kỹ thuật | 5 REQ chưa build (21, 28, 29, 36, 42) → TC FAIL nhưng không phải lỗi mới | Cao | Trung bình | Đánh dấu TC chờ build; không tính vào bug cho tới khi build | Impact Report |
| PR-04 | Kỹ thuật | Sau khi build khoá tài khoản (REQ-AUTH-42), chạy TC đăng nhập sai có thể khoá `USER1`/`USER2`/`ADMIN`; cách mở khoá chưa biết (AMB-AUTH-14 bỏ qua) | Trung bình | Cao | Dùng tài khoản tạo riêng cho TC khoá; tìm cách mở khoá qua CSDL local (RISK-AUTH-06) | RISK-AUTH-06 |
| PR-05 | Kỹ thuật | Chưa có project automation → công sức dựng framework chưa tính | Cao | Trung bình | `/generate-automation-framework` trước; chưa có ước lượng | Repo |
| PR-06 | Kỹ thuật | Dữ liệu test tích tụ (không xoá được tài khoản) | Cao | Thấp | Đặt tên `auto_…@example.com`, dọn tay | RISK-AUTH-05 |
| PR-07 | Kỹ thuật | Quy ước dữ liệu test cũ `@auto.test` và tên có chữ số bị server từ chối | Trung bình | Trung bình | Ghi vào quy tắc sinh dữ liệu (5.2) | RISK-AUTH-04 |
| PR-08 | Tổ chức | Năng lực Vòng 3 chưa kiểm chứng (CSDL/log/tích hợp) | Trung bình | Thấp | Xác minh khi cần; nhánh ❌ chuyển cho vai trò Dev | README docs |

### 8.2 Rủi ro SẢN PHẨM — tóm tắt

> Nguồn chính: [REQUIREMENTS_AUTH_SUMMARY.md](../requirements/auth/REQUIREMENTS_AUTH_SUMMARY.md) mục 5. Sửa ở đó, không sửa ở đây.

| Module | Rủi ro | Mức | Kiểm soát bằng | Nguồn |
|---|---|---|---|---|
| AUTH | Dò mật khẩu hàng loạt khi chưa build khoá tài khoản | 🔴 | REQ-AUTH-42 khi build; TC brute-force (Vòng 3) | RISK-AUTH-01 |
| AUTH | Liệt kê email đã đăng ký qua `409` | 🟡 | TC bảo mật kiểm lộ thông tin | RISK-AUTH-02 |
| AUTH | Mật khẩu yếu (chỉ cấm khoảng trắng) | 🟡 | Báo chính sách mật khẩu | RISK-AUTH-03 |
| AUTH | Dữ liệu test `@auto.test`/tên có chữ số bị từ chối | 🟡 | Quy tắc sinh dữ liệu | RISK-AUTH-04 |
| AUTH | Khoá nhầm tài khoản test | 🟡 | Tài khoản riêng | RISK-AUTH-06 |

## 9. Quản lý lỗi

> Phần mở rộng so với khung 29119-3 — xem 12.1.

### 9.1 Quy trình trạng thái lỗi

```text
TC FAIL ──/create-bug-report──→ 🔴 Đang mở ──Dev sửa──→ 🟡 Đã fix — chờ retest
                                    ▲                           │
                                    │                   /retest-fixed-bugs
                                    │                           │
                     NOT_FIXED ─────┤           ┌───────────────┼────────────────┐
                     PARTIAL   ─────┘         FIXED                      CANNOT_VERIFY
                                                │                   (giữ trạng thái, ghi lý do)
                                                ▼
                                            ⬛ Đóng
```

| Trạng thái | Ai chuyển | Điều kiện |
|---|---|---|
| 🔴 Đang mở | Tester | Bug report đủ Build/Version · TC ID · REQ ID · evidence |
| 🟡 Đã fix — chờ retest | Dev | Có build chứa bản sửa |
| ⬛ Đóng | Tester | Retest `FIXED` — lặp ≥ 2 lần theo Steps gốc |
| 🔴 Mở lại | Tester | Retest `NOT_FIXED` hoặc `PARTIAL` — không tạo bug trùng |

### 9.2 Thang Severity

| Severity | Định nghĩa | Ví dụ |
|---|---|---|
| 🔴 **Critical** | Chặn luồng chính, mất data, crash, security | Không login được, thanh toán sai tiền |
| 🟠 **Major** | Chức năng chính sai nhưng có workaround | Filter sai kết quả, export thiếu cột |
| 🟡 **Minor** | Chức năng phụ sai, UI lệch ảnh hưởng sử dụng | Validation message sai, sort không đúng |
| 🟢 **Trivial** | Lỗi hiển thị nhỏ, không ảnh hưởng chức năng | Sai chính tả, lệch margin |

### 9.3 Thang Priority

| Priority | Định nghĩa |
|---|---|
| **P1** | Fix ngay trong sprint hiện tại / hotfix |
| **P2** | Fix trong sprint kế tiếp |
| **P3** | Fix khi có thời gian (backlog) |

> Severity theo mức ảnh hưởng kỹ thuật; Priority theo mức khẩn cấp business. Tester đề xuất Severity; Priority do người phân loại lỗi chốt.

### 9.4 Phân loại lỗi & thời hạn xử lý

| | |
|---|---|
| Người phân loại lỗi (triage) | Chủ dự án |
| Họp phân loại lỗi | Không họp (làm một mình) |
| Bug đang mở tại ngày lập | Critical 0 · Major 0 · Minor 0 · Trivial 0 (chưa có `docs/bugs/`) |

| Severity | Thời hạn phản hồi | Thời hạn sửa xong |
|---|---|---|
| Critical | ❓ | ❓ |
| Major | ❓ | ❓ |
| Minor | ❓ | ❓ |
| Trivial | ❓ | ❓ |

## 10. Sản phẩm bàn giao

| Sản phẩm | Nơi lưu | Workflow sinh ra |
|---|---|---|
| Master Test Plan + bản lưu phiếu | `docs/test-plans/test_plan_release_1.0.md` · `.input.yaml` | `/generate-master-test-plan` |
| Tài liệu requirements | `docs/requirements/auth/` — `web/` | `/generate-requirements-from-website` |
| Test cases | `docs/testcases/auth/web/` | `/generate-testcases-manual-rbt` |
| Execution report | `docs/executions/auth/web/run_*/` | `/execute-test-cases` |
| Retest report | `docs/executions/auth/web/retest_*/` | `/retest-fixed-bugs` |
| Bug report | `docs/bugs/auth/web/` | `/create-bug-report` |
| Automation script + report | Project automation · `reports/` | `/generate-automation-web` |
| Ma trận truy vết | `docs/traceability/traceability_matrix.md` | `/generate-traceability-matrix` |
| Báo cáo tiến độ | `docs/executions/test_progress_release_1.0_<YYYYMMDD>.md` | `/generate-test-progress-report` |
| Báo cáo tổng hợp | `docs/executions/test_summary_release_1.0_*.md` | `/generate-test-summary-report` |

## 11. Phê duyệt

| Vai trò | Tên | Phiên bản duyệt | Ngày | Ý kiến |
|---|---|---|---|---|
| QA Lead kiêm Product Owner | Chủ dự án | ❓ | ❓ | ❓ |

## 12. Ánh xạ chuẩn tài liệu

### 12.1 Đối chiếu mục

> Biên soạn **theo cấu trúc** ISO/IEC/IEEE 29119-3 — Test Plan và phủ đủ nội dung điển hình của test plan theo **ISTQB CTFL v4.0 mục 5.1.1**. Cột IEEE 829 theo khung Test Plan bản **1998**. Bảng để người duyệt đối chiếu, **không** phải tuyên bố đã được đánh giá tuân thủ. Tên mục 29119-3 chưa đối chiếu với bản chuẩn (ô treo 12); bản sửa lỗi ISTQB v4.0.1 chưa đối chiếu.

| Mục trong plan | ISO/IEC/IEEE 29119-3 — Test Plan | ISTQB CTFL v4.0 — 5.1.1 | IEEE 829-1998 |
|---|---|---|---|
| Kiểm soát tài liệu | Document-specific information | — | Test plan identifier |
| 1.1 | Introduction · Context of the testing — Project/test sub-process | Context — test objectives | Introduction |
| 1.2 | Context — Test item(s) | Context — test basis | Introduction |
| 2.1 | Context — Test item(s) · Test scope | Context — scope | Test items · Features to be tested |
| 2.2 | Context — Test scope (loại trừ) | Context — scope | Features not to be tested |
| 2.3 | Context — Assumptions and constraints | Assumptions and constraints | — |
| 2.4 | Context — Stakeholders · Testing communication | Stakeholders · Communication | — |
| 3.1 | Test strategy — Test sub-processes | Test approach — test levels | Approach |
| 3.2 · 3.2.1 | Test strategy — Test sub-processes · Test design techniques | Test approach — test types | Approach |
| 3.3 | Test strategy — Test design techniques | Test approach — test techniques | Approach |
| 3.4 | Staffing — Roles, activities, and responsibilities | Test approach — independence of testing | Responsibilities |
| 3.5 | Test strategy — Retesting and regression testing | Test approach — test types | Approach |
| 3.6 | Test strategy — Metrics to be collected | Test approach — metrics to be collected | — |
| 3.7 | Test strategy — Test sub-processes | Test approach — test types (CTFL 5.1.6) | Approach |
| 4.1 | Test strategy | Test approach — entry criteria | — |
| 4.2 | Test strategy — Test completion criteria | Test approach — exit criteria | Item pass/fail criteria |
| 4.3 | Test strategy — Suspension and resumption criteria | — | Suspension criteria and resumption requirements |
| 5.1 | Test strategy — Test environment requirements | Test approach — test environment requirements | Environmental needs |
| 5.2 | Test strategy — Test data requirements | Test approach — test data requirements | Environmental needs |
| 5.3 | Test strategy — Test environment requirements | — | Environmental needs |
| 6 | Staffing — Roles, activities, responsibilities · Hiring · Training needs | Stakeholders — responsibilities, hiring and training needs | Responsibilities · Staffing and training needs |
| 7.1 | Schedule | Budget and schedule | Schedule |
| 7.2 | Testing activities and estimates | Budget and schedule | Testing tasks |
| 7.3 | Testing activities and estimates | Budget and schedule | — |
| 8.1 | Risk register — Project risks | Risk register — project risks | Risks and contingencies |
| 8.2 | Risk register — Product risks | Risk register — product risks | Risks and contingencies |
| 9 | — *(mở rộng; CTFL v4.0 mục 5.5)* | — | — |
| 10 | Test strategy — Test deliverables | Test approach — test deliverables | Test deliverables |
| 11 | Document-specific information — Approval authority | — | Approvals |
| 12.2 | Test strategy — Deviations from the Organizational Test Strategy | Test approach — deviations from organizational policy/strategy | — |

**Rủi ro sản phẩm:** plan chỉ tóm tắt ở 8.2 — nguồn chính là tài liệu requirements của module.

**Phần mở rộng ngoài khung chuẩn:** 3.7 Chiến lược tự động hoá · 9 Quản lý lỗi.

### 12.2 Điểm làm khác chính sách & chiến lược kiểm thử chung (Deviations)

Không áp dụng — tổ chức chưa có Test Policy và Test Strategy.
