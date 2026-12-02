# Execution Report — AUTH · Chạy lại TC 002, 011 sau khi cập nhật TC

| Thông tin | Nội dung |
|---|---|
| Run ID | run_1796225400 |
| Nền tảng | `web` |
| Loại nguồn | `Bộ TC` |
| Nguồn TC | [part_01_web_smoke.md](../../../../testcases/auth/web/parts/part_01_web_smoke.md) (TC 002) · [part_02_web_dang-nhap-phien.md](../../../../testcases/auth/web/parts/part_02_web_dang-nhap-phien.md) (TC 011) |
| Phạm vi | 2 TC — chạy lại 2 TC FAIL của [run_1796224418](../run_1796224418/execution_report.md) sau khi cập nhật TC |
| Môi trường | `http://localhost:5173` — local, riêng |
| Tài khoản | Không cần đăng nhập (khách) |
| Bắt đầu → Kết thúc | 02-12-2026 22:30 → 22:32 |
| Môi trường dùng chung? | Không |
| Video | Không — chưa nạp tool quay (user đã chọn chạy không video ở lần chạy trước) |

## 1. Tổng kết

| Trạng thái | Số lượng | Tỷ lệ |
|---|---|---|
| ✅ PASS | 2 | 100% |
| ❌ FAIL | 0 | 0% |
| ⚠️ BLOCKED | 0 | 0% |
| ⏭️ SKIPPED | 0 | 0% |
| **Tổng** | **2** | 100% |

> **Pass rate:** 2/2 = 100%

## 2. Kết quả từng TC

| TC ID | Test Scenario | Kết quả | Bước fail | Ghi chú |
|---|---|---|---|---|
| CB_AUTH_TC_002 | Trang Đăng ký hiển thị đủ thành phần mặc định | ✅ PASS | — | Gợi ý `…8–20 ký tự.` và `Từ 8 đến 20 ký tự.` khớp Expected mới; nút `Đăng ký` mờ; link `Đăng nhập` chuyển sang `/login` |
| CB_AUTH_TC_011 | Email sai định dạng bị máy chủ từ chối | ✅ PASS | — | 4/4 biến thể (`abcdefgh`, `abcdefg@`, `@example.com`, `a b@example.com`): nút bấm được, gửi đi, `422`, thông báo chung. `@NeedsVerify` giữ — nguyên văn thông báo riêng chờ AMB-AUTH-22b |

## 3. Chi tiết TC FAIL

Không có.

## 4. TC BLOCKED

Không có.

## 5. Dữ liệu đã tạo & dọn dẹp

Không tạo dữ liệu mới (chỉ mở trang và gửi đăng nhập sai).

## 6. Đề xuất bước tiếp theo

- TC 002 đã PASS — đã gỡ `@NeedsVerify` ở bước cập nhật TC.
- Tổng sau 2 lần chạy part 01 + 02: 17 PASS · 2 FAIL (TC 018, 019 — `@ChuaBuild`).
