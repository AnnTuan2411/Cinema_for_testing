## Impact Report — AUTH-VAL-20261202 · 02-12-2026

Nguồn: user gửi ngày 02-12-2026 (nội dung cập nhật validation cho đăng nhập/đăng ký). Tài liệu: [REQUIREMENTS_AUTH_SUMMARY.md](../REQUIREMENTS_AUTH_SUMMARY.md) · [requirements_auth_web.md](../web/requirements_auth_web.md). Bộ TC hiện có: 50 TC, xem [TEST_CASES_AUTH_SUMMARY.md](../../../testcases/auth/TEST_CASES_AUTH_SUMMARY.md).

### Tóm tắt
| Nhóm | Số lượng | REQ |
|---|---|---|
| 🟢 Thêm mới | 0 | — |
| ⚪ Thêm mới, chưa build | 2 | REQ-AUTH-43 (email đăng ký 8–20 ký tự) · REQ-AUTH-44 (đăng nhập kiểm email, mật khẩu 8–20 ký tự — từ trả lời AMB-AUTH-17) |
| 🟡 Sửa | 8 | REQ-AUTH-25, 26, 27, 28, 29, 30, 35 (cả 7 chưa build) · REQ-AUTH-39 (ngoại lệ thông báo riêng ở form đăng nhập) |
| 🔴 Bỏ | 0 | — |
| ⏸️ Trùng, không tác động | 1 | REQ-AUTH-34 (mật khẩu tối thiểu 8) |
| Ngoài module `AUTH` | 4 nhóm | Đổi mật khẩu · hồ sơ · email thanh toán (`PROF`/`PAY`) · nội dung phim (`MOVIE`) · mô tả combo (`CONC`) → ghi ở `docs/requirements/README.md` |

### Test case cần xử lý
| TC ID | REQ liên quan | Hành động | Lý do |
|---|---|---|---|
| CB_AUTH_TC_005 | REQ-AUTH-37 | ⚠️ Review & sửa | Dữ liệu `auto_reg_1796169600@example.com` dài 31 ký tự > 20 → đăng ký bị từ chối. Đổi email sinh mới có phần trước `@` ≤ 8 ký tự |
| CB_AUTH_TC_019 | REQ-AUTH-42 | ⚠️ Review & sửa | Email `auto_lock_…@example.com` dài 33 ký tự → không đăng ký được tài khoản khoá thử |
| CB_AUTH_TC_039 | REQ-AUTH-04, 37, 38 | ⚠️ Review & sửa | Email `auto_api_…@example.com` dài 31 ký tự |
| CB_AUTH_TC_021 | REQ-AUTH-25 | ⚠️ Review & sửa | Biên dưới đổi từ 2 → 8: `A` vẫn bị từ chối nhưng không còn là biên. Đổi sang 7 ký tự (VD `Nguyen V`… tên 7 ký tự) |
| CB_AUTH_TC_022 | REQ-AUTH-25, 26 | ⚠️ Review & sửa | `AB` (2) và 100 ký tự nay bị từ chối; đổi thành 8 và 20 ký tự. Biến thể dán 101 ký tự → dán 21 ký tự |
| CB_AUTH_TC_023 | REQ-AUTH-27 | ⚠️ Review & sửa | `O'Brien` (7), `Dr.Who`, `Van A.` (dấu chấm), `Иван` (4) nay bị từ chối. Thay bằng tên 8–20 ký tự: `O'Brien Smith`, `Иван Петров`, `Mary-Jane O'Neil`… |
| CB_AUTH_TC_024 | REQ-AUTH-27, 29 | ⚠️ Review & sửa | Toàn bộ biến thể (`阮文A`, `Nguyen.Van`, `a-b`, `ab.`, `a b c`, `Dr.`) hoặc ngắn hơn 8 hoặc có dấu chấm → nay bị từ chối. Viết lại dữ liệu hợp lệ 8–20 ký tự |
| CB_AUTH_TC_025 | REQ-AUTH-30 | ⚠️ Review & sửa | Thêm kiểm gộp khoảng trắng liên tiếp (`  Nguyen   Van ` → `Nguyen Van`). `  Nguyen Van ` vẫn qua |
| CB_AUTH_TC_026 | REQ-AUTH-28 | ⚠️ Review & sửa | `Van2` (4 ký tự) bị từ chối vì độ dài chứ không vì chữ số → đổi `Nguyen Van2`; `<b>x</b>` đúng 8 ký tự cần kiểm lại |
| CB_AUTH_TC_027 | REQ-AUTH-29 | ⚠️ Review & sửa | Biến thể a `Nguyen  Van` (2 khoảng trắng) **không còn bị từ chối** — được gộp. Các biến thể còn lại ngắn hơn 8 ký tự (`'ab`, `-ab`…) → viết lại dài ≥ 8, thêm `Nguyen - Van` |
| CB_AUTH_TC_028 | REQ-AUTH-29 | ⚠️ Review & sửa | `a - b`, `. Who`, `Dr .Who` ngắn/chứa dấu chấm; viết lại theo quy tắc mới (phần tên không có chữ cái) |
| CB_AUTH_TC_029 | REQ-AUTH-28, 29 | ⚠️ Review & sửa — **đảo kết quả** | Trước: `O’Brien`, `Dr. Who`, `J. R` được chấp nhận (chưa build). Nay: dấu chấm và dấu nháy cong đều bị từ chối. Đổi Expected thành bị từ chối, gỡ tag `@ChuaBuild` của phần nháy cong (đã trùng hiện trạng) |
| CB_AUTH_TC_034 | REQ-AUTH-34, 35 | ⚠️ Review & sửa | Biến thể b 72 ký tự và c 73 ký tự nay bị từ chối. Đổi thành 20 và dán 21 ký tự |
| CB_AUTH_TC_042 | REQ-AUTH-28 | ⚠️ Review & sửa | `😀 Van` (6 ký tự) và `<script>alert(1)</script>` (25 ký tự) bị từ chối vì độ dài, che mất kiểm ký tự. Đổi `😀 Nguyen`, rút ngắn mã script ≤ 20 |
| CB_AUTH_TC_002 | REQ-AUTH-23 | ⚠️ Chưa rà soát | Gợi ý dưới ô Họ tên (`…dấu chấm, gạch nối…`) và ô Mật khẩu (`Từ 8 đến 72 ký tự.`) nhiều khả năng đổi khi build; chữ mới chưa được đặc tả |
| CB_AUTH_TC_048 | REQ-AUTH-40 | ⚠️ Chưa rà soát | Gợi ý EN `Letters, spaces, dots, hyphens and apostrophes only.` · `8 to 72 characters.` — cùng lý do |
| — | REQ-AUTH-43 | ➕ Viết mới | Email đăng ký **bị từ chối** khi 7 ký tự và 21 ký tự (một TC, 2 biến thể) |
| — | REQ-AUTH-43 | ➕ Viết mới | Email đăng ký **được chấp nhận** khi đúng 8 và 20 ký tự (dùng email đã có tài khoản để khỏi tạo thêm — hoặc `…@example.com` phần trước `@` ≤ 8 ký tự) |
| CB_AUTH_TC_009 | REQ-AUTH-13, 44 | ⚠️ Review & sửa | Dùng `auto_khongtontai_…@example.com` (39 ký tự): sau khi build có thể bị từ chối ngay vì độ dài, không còn là "email chưa đăng ký". Đổi sang email ≤ 20 ký tự (VD `ko1234@example.com`) |
| CB_AUTH_TC_010 | REQ-AUTH-10, 44 | ⚠️ Review & sửa | Cùng lý do với 009 — email 39 ký tự (sau build sẽ hiện `Email phải từ 8 đến 20 ký tự.`, không phải thông báo chung); Expected "cùng thông báo như sai mật khẩu" chỉ đúng nếu email hợp lệ về độ dài |
| CB_AUTH_TC_012 | REQ-AUTH-12, 44 | ⚠️ Review & sửa | `auto_khongtontai_…@auto.test` (37 ký tự) sẽ bị chặn bởi độ dài trước khi tới kiểm miền `.test`, che mất REQ-12. Đổi email `.test` ≤ 20 ký tự (VD `ko1234@auto.test`, 16) |
| CB_AUTH_TC_040 | REQ-AUTH-09, 10, 12, 44 | ⚠️ Review & sửa | Biến thể a, b dùng email 37–39 ký tự (cùng lý do 009/010/012) — đổi dữ liệu |
| CB_AUTH_TC_046 | REQ-AUTH-03, 44 | ⚠️ Review & sửa | Expected "ô mật khẩu không `minlength`/`maxlength`" sẽ sai khi build REQ-44 (nếu dev chặn gõ ở ô) |
| — | REQ-AUTH-44 | ➕ Viết mới | Đăng nhập bị từ chối khi email 7/21 ký tự → hiện đúng `Email phải từ 8 đến 20 ký tự.`; mật khẩu 7/21 ký tự → hiện đúng `Mật khẩu phải từ 8 đến 20 ký tự.` (tách 2 TC theo ô, vì khác thông báo); thêm 1 biến thể cả hai ô cùng sai → chỉ thấy thông báo ô Email, không có thông báo mật khẩu; thêm biến thể bản EN (đổi ngôn ngữ sang English, kiểm hai thông báo tiếng Anh) |
| CB_AUTH_TC_037 | REQ-AUTH-39 | ⚠️ Review & sửa | Nếu có biến thể đăng nhập với dữ liệu sai độ dài thì Expected "một thông báo chung" nay sai — giới hạn TC vào lỗi không phải độ dài |
| — | REQ-AUTH-26, 35, 43 | ➕ Viết mới (API) | Phía máy chủ từ chối họ tên 21 ký tự, mật khẩu 21 ký tự, email 21 ký tự (ô có thể chặn gõ nên chỉ API kiểm được) |

TC đăng nhập **không** bị ảnh hưởng bởi REQ-44 (dữ liệu trong 8–20 ký tự): 003, 008, 013, 014, 038, 041; 007 cần kiểm lại nếu nút Đăng nhập bắt đầu mờ khi độ dài sai. Tài khoản `USER1`/`USER2`/`ADMIN` trong `.env` đều có email, mật khẩu trong 8–20.

**Thông báo lỗi riêng từng ô (REQ-AUTH-39, AMB-AUTH-21d):** các TC sau đang assert thông báo chung `Dữ liệu chưa hợp lệ, vui lòng kiểm tra lại.` và phải đổi Expected khi biết nguyên văn — **011, 012, 021, 022, 023, 024, 026, 027, 028, 029, 030, 033, 034, 035, 036, 037, 042**. Đã biết nguyên văn: họ tên sai ký tự/định dạng (026, 027, 028, 029, 042, 024 biến thể bị từ chối), độ dài email/mật khẩu. Chưa biết (chờ AMB-AUTH-22): họ tên sai độ dài (021, 022), email sai định dạng (011, 012, 030?), mật khẩu có khoảng trắng (036), họ tên rỗng (025). TC 037 (không ô nào tô viền lỗi, thông báo chung) viết lại hoàn toàn. Thêm TC mới: **thứ tự báo lỗi đăng ký** (họ tên sai + email sai → chỉ thấy lỗi họ tên; họ tên đúng + email sai → lỗi email) và **định dạng trước độ dài trong cùng một ô** (VD họ tên `A1` → báo sai ký tự, không báo độ dài).

TC **không** bị ảnh hưởng: 040 biến thể e (`A` vẫn bị từ chối), các TC đăng nhập 001–018 không nêu ở trên, 031, 032, 038, 041, 043–047, 049, 050. (TC 033, 035, 036, 037 **có** bị ảnh hưởng bởi thông báo riêng từng ô — xem đoạn trên; REQ-34 mật khẩu tối thiểu 8 không đổi về ngưỡng nhưng đổi thông báo.)

### Ambiguity
| Mã | Chuyển trạng thái | Ghi chú |
|---|---|---|
| AMB-AUTH-03 | ✅ → ✅ (bị thay thế) | Kết luận cũ "chấp nhận dấu nháy cong, `Dr. Who`, `J. R`" bị ticket đảo: chỉ nhận `'` và `-`, bỏ dấu chấm |
| AMB-AUTH-16 | ⏭️ (Assumption về tên bị thay) | Phần email giữ nguyên |
| AMB-AUTH-17 | (mới) ❓ → ✅ 02-12-2026 | **Có áp cho Đăng nhập** (khác Assumption tạm) → sinh REQ-AUTH-44; cách từ chối và tài khoản cũ → AMB-AUTH-20 |
| AMB-AUTH-18 | (mới) ❓ → ✅ 02-12-2026 | Chốt theo Assumption tạm: họ tên đếm sau chuẩn hoá; email đếm cả `@miền`. TC giữ nguyên |
| AMB-AUTH-19 | (mới) ❓ → ✅ 02-12-2026 | Chốt theo Assumption tạm: quy tắc vị trí còn hiệu lực (trừ khoảng trắng liền nhau). TC giữ nguyên |
| AMB-AUTH-20 | (mới) ❓ → ✅ 02-12-2026 | **Thông báo riêng từng ô** (khác Assumption tạm): `Email phải từ 8 đến 20 ký tự.` · `Mật khẩu phải từ 8 đến 20 ký tự.` → sửa REQ-AUTH-44, REQ-AUTH-39 |
| AMB-AUTH-21 | (mới) ❓ → ✅ 02-12-2026 — (a), (b), (d), (e) chốt, (c) ⏭️ | (a) Cả hai ô cùng sai → chỉ hiện thông báo ô Email (trùng Assumption tạm, TC không phải sửa). (b) Bản EN dịch tương tự bản Việt: `Email must be 8 to 20 characters.` · `Password must be 8 to 20 characters.` (trùng Assumption tạm). (c) mã HTTP ⏭️ bỏ qua. **(d) Đăng ký cũng hiện thông báo riêng từng ô** (khác Assumption tạm) — thứ tự Họ tên → Email → Mật khẩu, mỗi ô báo định dạng trước độ dài sau; họ tên sai định dạng: `Họ và tên chỉ gồm chữ cái, khoảng trắng, dấu nháy đơn (') và gạch nối (-); mỗi phần phải có chữ cái.` → sửa REQ-AUTH-39. (e) không có tài khoản cũ. Assumption tạm: xem index |
| AMB-AUTH-22 | (mới) ❓ | Thiếu nguyên văn thông báo: họ tên sai độ dài · email/mật khẩu sai định dạng · họ tên rỗng · EN của thông báo họ tên · đăng nhập có đổi thông báo email sai định dạng không. Assumption tạm: xem index |

### Cảnh báo
- ⚠️ 7 REQ sửa + REQ-43 đều **chưa build**: các TC liên quan sẽ FAIL tới khi dev xong. Gắn `@ChuaBuild` khi cập nhật TC.
- ⚠️ **Dữ liệu thử cũ vỡ hàng loạt**: email `auto_…_<epoch>@example.com` (31–34 ký tự), mật khẩu thử 72 ký tự, mọi họ tên ngắn hơn 8. Tài khoản `USER1`/`ADMIN` trong `.env` chưa kiểm độ dài; chỉ ảnh hưởng đăng ký.
- ⚠️ RISK-AUTH-08: áp 8–20 cho đăng nhập — tài khoản cũ có mật khẩu/email ngoài khoảng này (nếu có) không đăng nhập được; chưa đo được trên môi trường thật.
- ⚠️ RISK-AUTH-07: giới hạn 8–20 từ chối tên thật hợp lệ (`Lê An`, `Иван`) và email dài — nên xác nhận với PO là chủ ý.
- ⚠️ Ticket còn nêu **đổi mật khẩu, hồ sơ, email khách ở thanh toán, nội dung phim, mô tả combo**: ngoài module `AUTH`, đã ghi ở danh mục để áp khi recon `PROF` / `PAY` / `MOVIE` / `CONC`.

Workflow kế tiếp: `/update-testcases-from-impact` cho module `AUTH` (đọc file này).
