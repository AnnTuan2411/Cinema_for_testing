## Impact Report — AUTH-AMB-20261202-2 · 02-12-2026

Nguồn: user xác nhận ngày 02-12-2026. Tài liệu: [REQUIREMENTS_AUTH_SUMMARY.md](../REQUIREMENTS_AUTH_SUMMARY.md). Tiếp nối [impact_AUTH-AMB-20261202.md](impact_AUTH-AMB-20261202.md).

### Tóm tắt
| Nhóm | Số lượng | REQ |
|---|---|---|
| 🟢 Thêm mới | 0 | — |
| 🟡 Sửa | 0 | — |
| 🔴 Bỏ | 0 | — |
| ✏️ Biên tập câu chữ | 3 | REQ-AUTH-28, 36, 42 (chỉ đổi dẫn chiếu AMB) |
| ⏸️ Trùng, không tác động | 42 | Toàn bộ nội dung REQ giữ nguyên |

### Test case cần xử lý
Không tác động. Chưa có TC cho module `AUTH` (`docs/testcases/` trống); kết luận mới trùng Assumption tạm nên không làm TC nào stale khi sinh sau này.

### Ambiguity
| Mã | Chuyển trạng thái | Ghi chú |
|---|---|---|
| AMB-AUTH-14 | ❓ → ⏭️ | Bỏ qua: web local tạm thời. Giữ Assumption tạm; REQ-AUTH-42 không đặc tả thời gian/cách mở khoá/thông báo |
| AMB-AUTH-15 | ❓ → ✅ | Thông báo chung theo REQ-AUTH-39 — trùng Assumption tạm |
| AMB-AUTH-16 | ❓ → ⏭️ | Bỏ qua: web local tạm thời. Giữ Assumption tạm cho REQ-AUTH-28, 29 |

### Cảnh báo
- ⚠️ Không còn AMB ❓ treo. Vì AMB-14 bỏ qua, TC cho REQ-AUTH-42 chỉ kiểm được "sau 5 lần sai thì bị từ chối kể cả mật khẩu đúng"; không có expected cụ thể về thông báo.
- ⚠️ REQ-AUTH-21, 28, 29, 36, 42 vẫn là yêu cầu chưa build — TC sẽ FAIL tới khi dev làm xong.
- RISK-AUTH-06 giữ nguyên (khoá `USER1`/`USER2`/`ADMIN` khi chạy TC đăng nhập sai).

Workflow kế tiếp: `/generate-testcases-manual-rbt` cho module AUTH.
