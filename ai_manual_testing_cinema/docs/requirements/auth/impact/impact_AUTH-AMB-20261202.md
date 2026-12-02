## Impact Report — AUTH-AMB-20261202 · 02-12-2026

Nguồn: user xác nhận các AMB của module `AUTH` ngày 02-12-2026. Tài liệu: [REQUIREMENTS_AUTH_SUMMARY.md](../REQUIREMENTS_AUTH_SUMMARY.md).

### Tóm tắt
| Nhóm | Số lượng | REQ |
|---|---|---|
| 🟢/⚪ Thêm mới (chưa build) | 1 | REQ-AUTH-42 |
| 🟡 Sửa | 5 | REQ-AUTH-20, 21, 28, 29, 36 (21, 28, 29, 36 chưa build) |
| 🔴 Bỏ | 1 | REQ-AUTH-17 |
| ⏸️ Trùng, không tác động | 35 | Phần còn lại, gồm REQ-AUTH-06, 12 (AMB-07, 04 trùng hành vi hiện tại) |

### Test case cần xử lý
Chưa có test case nào cho module `AUTH` (`docs/testcases/` trống) → **không có TC stale**. Khi sinh TC lần đầu:

| TC | REQ liên quan | Hành động | Lý do |
|---|---|---|---|
| — | REQ-AUTH-42 | ➕ Viết mới (đánh dấu chờ build) | Khoá tài khoản sau 5 lần sai |
| — | REQ-AUTH-21, 36 | ➕ Viết theo REQ đã sửa (chờ build) | Chặn `/login`·`/register` khi đã đăng nhập; cấm khoảng trắng trong mật khẩu |
| — | REQ-AUTH-28, 29 | ➕ Viết theo REQ đã sửa (chờ build) | Chấp nhận dấu nháy cong, `Dr. Who`, `J. R` |
| — | REQ-AUTH-17 | ⛔ Không viết | Deprecated |

### Ambiguity
| Mã | Chuyển trạng thái | Ghi chú |
|---|---|---|
| AMB-AUTH-01, 02, 03, 04, 06, 07 | ❓ → ✅ | Xác nhận 02-12-2026; 07 và 04 trùng hành vi hiện tại, còn lại sinh/sửa REQ |
| AMB-AUTH-08, 10, 11, 12, 13 | ❓ → ✅ | Chốt theo Assumption tạm |
| AMB-AUTH-05, 09 | ❓ → ⏭️ | Bỏ qua theo yêu cầu |
| AMB-AUTH-14, 15, 16 | (mới) ❓ | Chi tiết khoá tài khoản · định nghĩa khoảng trắng · "tiêu chuẩn quốc tế" cụ thể |

### Cảnh báo
- ⚠️ REQ-AUTH-21, 28, 29, 36, 42 là yêu cầu **chưa build**: chạy TC sẽ FAIL cho đến khi dev làm xong — không tính là bug app cho tới lúc đó.
- ⚠️ AMB-AUTH-14 (🔴) còn treo: thông báo/thời gian khoá chưa rõ, chưa viết được expected result đầy đủ cho REQ-AUTH-42.
- ⚠️ RISK-AUTH-06: sau khi build khoá tài khoản, đừng dùng `USER1`/`USER2`/`ADMIN` cho TC đăng nhập sai.
- 🔎 Diễn giải "phù hợp tiêu chuẩn quốc tế" (AMB-AUTH-03, 04) là Assumption của tôi — cần PO xác nhận qua AMB-AUTH-16.

Workflow kế tiếp: `/update-testcases-from-impact` (khi đã có TC) hoặc `/generate-testcases-manual-rbt` cho module AUTH.
