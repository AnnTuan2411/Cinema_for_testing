# Requirements — Đăng nhập · Đăng ký (`AUTH`) — Tổng hợp (Index)

| Mục | Giá trị |
|---|---|
| Module | Đăng nhập · Đăng ký · Đăng xuất & phiên (`/login`, `/register`) |
| Hệ thống | CineBook (web, React + API `/api/v1`) |
| Prefix | `AUTH` |
| Nền tảng đã khảo sát | Web ✅ · Mobile ⬜ · API ⬜ |
| Dải mã đã dùng | `REQ-AUTH-01→44` · `AMB-AUTH-01→22` · `RISK-AUTH-01→08` |
| Mã kế tiếp | `REQ-AUTH-45` · `AMB-AUTH-23` · `RISK-AUTH-09` |
| Ngày khảo sát | 02-12-2026 |
| Phương pháp | UI recon (Playwright-style qua trình duyệt tích hợp) + quan sát network thụ động |

> Ghi chú tên: user gọi lệnh với tham số `LOGIN`; module được ghi theo prefix đã chốt `AUTH` (gồm đăng nhập, đăng ký, đăng xuất).

## 1. Tổng quan & Phạm vi

**Trong phạm vi:** form đăng nhập, form đăng ký, đăng xuất, giữ phiên, chuyển hướng cho khách, thông báo lỗi, VI/EN trên hai form.
**Ngoài phạm vi (module khác):** chỉnh hồ sơ (`PROF`), quản lý người dùng của Admin (`USER`), phân quyền route Admin (`DASH`). Không có chức năng quên mật khẩu / xác thực email / đổi mật khẩu ở giao diện (AMB-AUTH-10, đã chốt ngoài phạm vi). Ticket `AUTH-VAL-20261202` còn nêu quy tắc độ dài cho đổi mật khẩu, hồ sơ, email khách ở bước thanh toán, nội dung phim, mô tả combo — thuộc `PROF` / `PAY` / `MOVIE` / `CONC`, chưa có REQ, ghi ở danh mục `docs/requirements/README.md` để áp khi recon module đó.

## Bản đồ tài liệu

| Tài liệu | Nội dung | Dải REQ |
|---|---|---|
| [web/requirements_auth_web.md](web/requirements_auth_web.md) | REQ chỉ áp web · Field Spec · Validation Messages · User Flow · Danh mục Evidence | REQ-AUTH-01 → 44 |
| `web/evidence/` | 8 ảnh viewport 1600×750 | — |

Bản đồ phủ tài liệu nguồn: không có tài liệu — toàn bộ REQ sinh từ khảo sát UI thực tế.
REQ dùng chung ≥ 2 nền tảng: chưa có (mobile/API chưa khảo sát).

## 2. Ma trận phân quyền

| Hành động | Guest | User | Admin | Mức bằng chứng |
|---|---|---|---|---|
| Xem form `/login`, `/register` | ✅ | ❌ → `/` (REQ-AUTH-21; hiện tại vẫn thấy form) | ❌ → `/` (REQ-AUTH-21; hiện tại vẫn thấy form) | Hiện trạng đã kiểm chứng ✅ ✅ ✅ |
| Đăng nhập | ✅ | ❌ phải đăng xuất trước (REQ-AUTH-17 Deprecated) | ❌ phải đăng xuất trước | ✅ ✅ ✅ |
| Đăng ký tài khoản | ✅ | ❌ chặn `/register` (REQ-AUTH-21, chưa build) | ❌ chặn `/register` (REQ-AUTH-21, chưa build) | Guest ✅ · User/Admin: theo yêu cầu mới |
| Đăng xuất | — (không có nút) | ✅ | ✅ | ✅ ✅ ✅ |
| Vào trang cần đăng nhập (`/tickets`, `/profile`) | ❌ → `/login` | ✅ | ⚠️✅ (không thử `/tickets` bằng Admin) | ✅ ✅ ⚠️✅ |

**Tổng: Đã kiểm chứng 11 · Suy diễn 1 · Chưa rõ 0** (ô User/Admin ở 3 dòng đầu nay theo yêu cầu mới của AMB-AUTH-06, chưa build).

## 3. Ma trận trạng thái
Không áp dụng (module không có vòng đời trạng thái entity; chỉ có trạng thái phiên Khách ↔ Đã đăng nhập).

## 4. Điểm mơ hồ (AMB)

> Ngày 02-12-2026 PO/user đã xác nhận các AMB bên dưới (ticket `AUTH-AMB-20261202`). Cột Kết luận ghi ý người xác nhận; phần diễn giải thành REQ là Assumption tạm cần PO duyệt lại.

| Mã | Mức | Mô tả | Trạng thái | Kết luận / Assumption | Story |
|---|---|---|---|---|---|
| AMB-AUTH-01 | 🔴 | Không giới hạn số lần đăng nhập sai (11 lần liên tiếp đều `401`) | ✅ 02-12-2026 | Tối đa 5 lần, quá 5 lần thì khoá tài khoản → REQ-AUTH-42 (⚪ chưa build); chi tiết khoá → AMB-AUTH-14 | 01 |
| AMB-AUTH-02 | 🔴 | Mật khẩu chỉ kiểm độ dài, 8 khoảng trắng được chấp nhận | ✅ 02-12-2026 | Mật khẩu không được dùng ký tự trống/khoảng trắng → sửa REQ-AUTH-36 (chưa build); chi tiết → AMB-AUTH-15 | 03 |
| AMB-AUTH-03 | 🟡 | Gợi ý cho phép dấu chấm nhưng `Dr. Who`, `J. R`, dấu nháy cong bị từ chối | ✅ 02-12-2026 | "Phù hợp tiêu chuẩn quốc tế" → sửa REQ-AUTH-28, 29 (chấp nhận dấu nháy cong, `Dr. Who`, `J. R`; chưa build); tiêu chuẩn cụ thể → AMB-AUTH-16. **Bị thay thế 02-12-2026 (ticket `AUTH-VAL-20261202`):** họ tên chỉ nhận chữ cái, khoảng trắng, `'`, `-` — dấu chấm và dấu nháy cong đều bị từ chối → REQ-AUTH-28, 29 sửa lại | 03 |
| AMB-AUTH-04 | 🟡 | Email miền `.test` bị `422` dù cú pháp hợp lệ | ✅ 02-12-2026 | "Phù hợp tiêu chuẩn quốc tế": giữ từ chối `.test` (tên miền dành riêng RFC 2606/6761), REQ-AUTH-12 không đổi; tiêu chuẩn cụ thể → AMB-AUTH-16 | 01 |
| AMB-AUTH-05 | 🟡 | Đăng ký lộ email đã tồn tại (`409`) | ⏭️ Bỏ qua 02-12-2026 | Giữ hành vi hiện tại, không sinh REQ mới | 03 |
| AMB-AUTH-06 | 🟡 | Người đã đăng nhập vẫn mở được `/login`, `/register` | ✅ 02-12-2026 | Phải chặn truy cập hai trang này khi đã đăng nhập → sửa REQ-AUTH-21, Deprecated REQ-AUTH-17, sửa REQ-AUTH-20 (chưa build) | 02 |
| AMB-AUTH-07 | 🟡 | Admin đăng nhập xong về `/` | ✅ 02-12-2026 | Admin đăng nhập về `/` — trùng hành vi hiện tại, REQ-AUTH-06 giữ nguyên | 01 |
| AMB-AUTH-08 | 🟢 | Server `message` khác chữ UI | ✅ 02-12-2026 | Chốt theo Assumption tạm: test UI theo chữ UI, API theo `code` | 04 |
| AMB-AUTH-09 | 🟡 | Không đo được thuộc tính cookie và hạn phiên | ⏭️ Bỏ qua 02-12-2026 | Không xử lý | 01 |
| AMB-AUTH-10 | 🟡 | Không có quên mật khẩu, xác thực email, nút hiện/ẩn mật khẩu | ✅ 02-12-2026 | Chốt theo Assumption tạm: ngoài phạm vi hiện tại | Epic |
| AMB-AUTH-11 | 🟢 | `document.title` không dịch theo ngôn ngữ | ✅ 02-12-2026 | Chốt theo Assumption tạm: giữ nguyên | 04 |
| AMB-AUTH-12 | 🟡 | `POST /auth/logout` hiện `ERR_ABORTED` dù `204` | ✅ 02-12-2026 | Chốt theo Assumption tạm: không assert mã request này | 02 |
| AMB-AUTH-13 | 🟢 | Lỗi 422 chỉ một câu chung | ✅ 02-12-2026 | Chốt theo Assumption tạm: giữ nguyên (REQ-AUTH-39) | 04 |
| AMB-AUTH-14 | 🔴 | Chi tiết khoá tài khoản (REQ-AUTH-42): thời gian khoá, cách mở khoá, thông báo, mã HTTP, đếm theo tài khoản hay IP | ⏭️ Bỏ qua 02-12-2026 | Web local tạm thời, không dùng lâu dài → không làm rõ thêm. Giữ Assumption tạm: đếm theo tài khoản, lần sai liên tiếp, về 0 khi thành công; thời gian/cách mở khoá/thông báo/mã HTTP không đặc tả | 01 |
| AMB-AUTH-15 | 🟡 | "Khoảng trắng" trong mật khẩu gồm những ký tự nào, báo lỗi thế nào | ✅ 02-12-2026 | Thông báo lỗi dùng chung theo REQ-AUTH-39 (`Dữ liệu chưa hợp lệ, vui lòng kiểm tra lại.`) — trùng Assumption tạm. Phạm vi "khoảng trắng" giữ: mọi ký tự trắng (space, tab, xuống dòng) | 03 |
| AMB-AUTH-16 | 🟡 | "Tiêu chuẩn quốc tế" cho họ tên và email chưa nêu tên tiêu chuẩn; `@example.com` cũng là tên miền dành riêng nhưng vẫn được chấp nhận | ⏭️ Bỏ qua 02-12-2026 | Web local tạm thời → không làm rõ chuẩn cụ thể. Giữ Assumption tạm: tên chấp nhận dấu nháy cong, `Dr. Who`, `J. R`; email giữ nguyên hành vi hiện tại. *(Assumption về tên đã bị ticket `AUTH-VAL-20261202` thay thế — xem AMB-AUTH-03)* | 03 |
| AMB-AUTH-17 | 🟡 | Ràng buộc độ dài 8–20 (email, mật khẩu) có áp cho form **Đăng nhập** không; tài khoản cũ ngoài 8–20 xử lý ra sao | ✅ 02-12-2026 | **Có áp cho Đăng nhập** (khác Assumption tạm cũ "chỉ áp đăng ký") → sinh REQ-AUTH-44. Cách từ chối (mã, thông báo) và tài khoản cũ ngoài 8–20 chưa nêu → AMB-AUTH-20. Tài khoản test trong `.env` đều trong khoảng 8–20 | 01, 03 |
| AMB-AUTH-18 | 🟡 | Độ dài họ tên đếm trước hay sau khi chuẩn hoá khoảng trắng; độ dài email có tính phần `@miền` | ✅ 02-12-2026 | Chốt theo Assumption tạm: họ tên đếm **sau** chuẩn hoá (bỏ khoảng trắng 2 đầu, gộp liên tiếp); email đếm toàn chuỗi gồm `@miền` | 03 |
| AMB-AUTH-19 | 🟡 | Quy tắc vị trí dấu phân cách của REQ-AUTH-29 (không đứng đầu, cuối, liền nhau) còn hiệu lực sau ticket không | ✅ 02-12-2026 | Chốt theo Assumption tạm: còn hiệu lực, trừ khoảng trắng liền nhau (nay được gộp thành một) | 03 |
| AMB-AUTH-20 | 🟡 | Đăng nhập với email/mật khẩu ngoài 8–20 ký tự: trả mã nào, thông báo gì; tài khoản cũ ngoài 8–20 xử lý ra sao | ✅ 02-12-2026 | **Thông báo riêng từng ô** (khác Assumption tạm "`401` thông báo chung"): email → `Email phải từ 8 đến 20 ký tự.`; mật khẩu → `Mật khẩu phải từ 8 đến 20 ký tự.` → cập nhật REQ-AUTH-44, REQ-AUTH-39 (ngoại lệ). Phần còn lại → AMB-AUTH-21 | 01 |
| AMB-AUTH-21 | 🟡 | Chưa nêu cho thông báo độ dài ở đăng nhập: (a) cả email và mật khẩu cùng sai thì hiện thông báo nào; (b) bản tiếng Anh; (c) mã HTTP; (d) form đăng ký có dùng cùng kiểu thông báo riêng không; (e) tài khoản cũ ngoài 8–20 | ✅ 02-12-2026 | (a) thông báo ô Email trước · (b) EN dịch tương tự · (c) ⏭️ bỏ qua, không đặc tả mã HTTP · **(d) Có: đăng ký cũng hiện thông báo riêng từng ô, thứ tự Họ tên → Email → Mật khẩu; trong mỗi ô báo sai định dạng trước, độ dài sau** (khác Assumption tạm "đăng ký giữ thông báo chung") → sửa REQ-AUTH-39 · (e) không có tài khoản cũ cần xử lý. Chi tiết nguyên văn còn thiếu → AMB-AUTH-22 | 01, 03, 04 |
| AMB-AUTH-22 | 🟡 | Chưa có nguyên văn thông báo: (a) họ tên sai độ dài; (b) email sai định dạng; (c) mật khẩu sai định dạng (chứa khoảng trắng); (d) họ tên rỗng/toàn khoảng trắng; (e) bản EN của thông báo họ tên; (f) form đăng nhập có đổi thông báo email sai định dạng (REQ-AUTH-11) từ thông báo chung không | ❓ | Assumption tạm: (a) `Họ và tên phải từ 8 đến 20 ký tự.`; (b)(c)(d) giữ thông báo chung `Dữ liệu chưa hợp lệ, vui lòng kiểm tra lại.` cho tới khi có nguyên văn; (e) dịch tương tự; (f) không đổi | 04 |

## 5. Rủi ro (RISK)

| Mã | Mức | Rủi ro | Giảm thiểu |
|---|---|---|---|
| RISK-AUTH-01 | 🔴 | Dò mật khẩu hàng loạt khi chưa build khoá tài khoản | REQ-AUTH-42 xử lý khi build; test brute-force ở Vòng 3 |
| RISK-AUTH-02 | 🟡 | Liệt kê email đã đăng ký qua `409` (AMB-AUTH-05 đã bỏ qua, chấp nhận) | TC bảo mật kiểm lộ thông tin |
| RISK-AUTH-03 | 🟡 | Mật khẩu yếu (chỉ cấm khoảng trắng) | Báo PO về chính sách mật khẩu |
| RISK-AUTH-04 | 🟡 | Dữ liệu test `@auto.test` và tên có chữ số bị từ chối | Dùng `@example.com`, tên chỉ chữ cái |
| RISK-AUTH-05 | 🟢 | Không xoá được tài khoản test | Đặt tên `auto_…`, dọn trực tiếp CSDL (local) |
| RISK-AUTH-06 | 🟡 | Sau khi build REQ-AUTH-42, TC đăng nhập sai lặp có thể khoá `USER1`/`USER2`/`ADMIN` trong `.env`; chưa biết cách mở khoá | Dùng tài khoản tạo riêng cho TC khoá; tìm cách mở khoá qua CSDL local |
| RISK-AUTH-07 | 🟡 | Giới hạn 8–20 loại cả tên thật hợp lệ (`Lê An` 5 ký tự, `Иван` 4, tên dài hơn 20) và email dài; dữ liệu thử cũ bị vỡ (`auto_reg_<epoch>@example.com` dài 31, `O'Brien` 7) | Báo PO xác nhận giới hạn là chủ ý; dữ liệu thử mới: họ tên 8–20 ký tự, email với `@example.com` có phần trước `@` ≤ 8 ký tự |
| RISK-AUTH-08 | 🟡 | Áp 8–20 cho **đăng nhập** (AMB-AUTH-17): tài khoản đã có mật khẩu/email ngoài khoảng này (nếu có) bị khoá ngoài hệ thống; TC đăng nhập dùng email dài (`auto_…@example.com`) không còn vào được | Kiểm dữ liệu tài khoản hiện có trước khi build; dữ liệu thử đăng nhập dùng email ≤ 20 ký tự, mật khẩu 8–20 |

## 6. Phân rã Epic / Story (44 REQ ≥ 25)

| Story | Tên | REQ | Số REQ |
|---|---|---|---|
| STORY-AUTH-01 | Đăng nhập | 01 → 17, 42, 44 | 19 |
| STORY-AUTH-02 | Đăng xuất & phiên | 18 → 22 | 5 |
| STORY-AUTH-03 | Đăng ký | 23 → 38, 43 | 17 |
| STORY-AUTH-04 | Thông báo lỗi, đa ngôn ngữ & trợ năng | 39 → 41 | 3 |
| **Tổng kiểm** | | | **44 ✅** (19+5+17+3) |

Trạng thái REQ: 🟢 29 · 🟡 11 (20, 21, 25, 26, 27, 28, 29, 30, 35, 36, 39) · 🔴 1 (17) · ⚪ 3 (42, 43, 44).
Phân bổ AMB/RISK: S01 → AMB 01, 04, 07, 09, 14, 17, 20, 21 · RISK 01, 06, 08 · S02 → AMB 06, 12 · S03 → AMB 02, 03, 05, 15, 16, 17, 18, 19 · RISK 02, 03, 07 · S04 → AMB 08, 11, 13, 22. Cấp Epic: AMB-AUTH-10 · RISK-AUTH-04, 05.

Thứ tự triển khai test gợi ý: Story 01 → 03 → 02 → 04. REQ 🟡/⚪ ghi "chưa build" chờ dev trước khi chạy.

## 7. Yêu cầu phi chức năng (quan sát được)

- Phiên bằng cookie, không lộ ở `document.cookie`/storage (REQ-AUTH-16).
- Hai ngôn ngữ VI/EN (REQ-AUTH-40). Hiệu năng, tương thích đa trình duyệt, mobile: chưa khảo sát.

## 8. Nhật ký thay đổi

| Ngày | Thay đổi | TC cần xử lý |
|---|---|---|
| 02-12-2026 | 🟡 Sửa REQ-AUTH-39 (thông báo riêng từng ô; đăng ký kiểm Họ tên → Email → Mật khẩu, mỗi ô báo định dạng trước độ dài sau; thêm thông báo họ tên `Họ và tên chỉ gồm chữ cái, khoảng trắng, dấu nháy đơn (') và gạch nối (-); mỗi phần phải có chữ cái.`) · bảng thông báo thêm 4 dòng · AMB-AUTH-21 ✅ (c ⏭️, d khác Assumption tạm, e không có) · mới AMB-AUTH-22 · Ticket AUTH-VAL-20261202 (trả lời AMB-AUTH-21c–e, 02-12-2026) | **Mọi TC đang kiểm thông báo chung** (011, 012, 021–024, 026–030, 033–037, 042) cần xem lại Expected; nguyên văn còn thiếu → chờ AMB-AUTH-22 — xem [impact](impact/impact_AUTH-VAL-20261202.md) |
| 02-12-2026 | ✏️ Biên tập REQ-AUTH-44 + bảng thông báo: thêm bản EN `Email must be 8 to 20 characters.` · `Password must be 8 to 20 characters.` · AMB-AUTH-21(b) ✅ (trùng Assumption tạm), còn ❓ (c–e) · Ticket AUTH-VAL-20261202 (trả lời AMB-AUTH-21b, 02-12-2026) | Không thêm TC ảnh hưởng — TC đăng nhập độ dài mới thêm biến thể kiểm bản EN; TC 048–050 (đa ngôn ngữ) kiểm lại nếu muốn phủ thông báo mới — xem [impact](impact/impact_AUTH-VAL-20261202.md) |
| 02-12-2026 | ✏️ Biên tập REQ-AUTH-44: cả hai ô cùng sai → chỉ hiện thông báo của ô Email · AMB-AUTH-21(a) ✅ (trùng Assumption tạm), (b–e) vẫn ❓ · Ticket AUTH-VAL-20261202 (trả lời AMB-AUTH-21a, 02-12-2026) | Không thêm TC ảnh hưởng — TC đăng nhập độ dài mới (đã nêu ở impact) thêm 1 biến thể "cả hai ô sai → chỉ thấy thông báo Email" — xem [impact](impact/impact_AUTH-VAL-20261202.md) |
| 02-12-2026 | 🟡 Sửa REQ-AUTH-44 (thông báo riêng từng ô: `Email phải từ 8 đến 20 ký tự.` · `Mật khẩu phải từ 8 đến 20 ký tự.`) và REQ-AUTH-39 (ngoại lệ thông báo chung ở form đăng nhập) · AMB-AUTH-20 ❓ → ✅ (khác Assumption tạm) · mới AMB-AUTH-21 · Ticket AUTH-VAL-20261202 (trả lời AMB-AUTH-20, 02-12-2026) | TC **009, 010, 012, 040** đổi Expected + dữ liệu (đã nêu ở impact), **TC mới** đăng nhập độ dài kiểm đúng 2 thông báo; **TC 037** (REQ-39) kiểm lại phạm vi chỉ còn lỗi không phải độ dài — xem [impact](impact/impact_AUTH-VAL-20261202.md) |
| 02-12-2026 | ⚪ Thêm REQ-AUTH-44 (đăng nhập kiểm độ dài email, mật khẩu 8–20 — trả lời AMB-AUTH-17: **có áp cho Đăng nhập**, khác Assumption tạm cũ) · AMB-AUTH-17, 18, 19 ❓ → ✅ (18, 19 chốt theo Assumption tạm) · mới AMB-AUTH-20, RISK-AUTH-08 · ticket `AUTH-VAL-20261202` (trả lời AMB 02-12-2026) | **5 TC** mới bị ảnh hưởng (009, 010, 012, 040 dùng email 37–39 ký tự; 046 kiểm thuộc tính ô mật khẩu) + 019, 039 đã có ở impact trước; **2 TC** viết mới (đăng nhập bị từ chối khi 7/21 ký tự — UI và API) — xem [impact](impact/impact_AUTH-VAL-20261202.md) |
| 02-12-2026 | 🟡 Sửa REQ-AUTH-25, 26, 27, 28, 29, 30, 35 (họ tên 8–20 ký tự, chỉ chữ cái · khoảng trắng · `'` · `-`, gộp khoảng trắng; mật khẩu tối đa 20) · ⚪ Thêm REQ-AUTH-43 (email đăng ký 8–20 ký tự) · REQ-AUTH-34 trùng, không đổi · AMB-AUTH-03 bị thay thế (dấu nháy cong, dấu chấm đều bị từ chối) · mới AMB-AUTH-17→19, RISK-AUTH-07. ticket `AUTH-VAL-20261202`, nhận 02-12-2026 | **16 TC** cần review/sửa (005, 019, 021–029, 034, 039, 042 + 002, 048 kiểm gợi ý), **3 TC** viết mới — xem [impact](impact/impact_AUTH-VAL-20261202.md) |
| 02-12-2026 | ⚪ Thêm REQ-AUTH-42 (khoá sau 5 lần sai) · 🟡 Sửa REQ-AUTH-20, 21, 28, 29, 36 · 🔴 Deprecated REQ-AUTH-17 · AMB-AUTH-01→04, 06, 07 ✅; 05, 09 ⏭️; 08, 10→13 ✅ theo Assumption tạm; mới AMB-AUTH-14→16, RISK-AUTH-06. Ticket `AUTH-AMB-20261202`, xác nhận 02-12-2026 | Chưa có TC (docs/testcases trống) — xem [impact](impact/impact_AUTH-AMB-20261202.md) |
| 02-12-2026 | AMB-AUTH-14, 16 ⏭️ bỏ qua (web local tạm thời); AMB-AUTH-15 ✅ thông báo chung theo REQ-AUTH-39. Không còn AMB ❓ treo. Ticket `AUTH-AMB-20261202-2`, xác nhận 02-12-2026 | Không tác động (chưa có TC) — xem [impact](impact/impact_AUTH-AMB-20261202-2.md) |
| 02-12-2026 | Tạo mới từ UI recon: 41 REQ, 13 AMB, 5 RISK, 8 evidence. Tạo 1 tài khoản test `auto_register_…@example.com` | — |
