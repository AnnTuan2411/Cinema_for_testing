# Danh mục Test Cases — CineBook (website đặt vé xem phim)

> Danh mục requirements: [../requirements/README.md](../requirements/README.md). Tiền tố TC ID: `CB_<MODULE>_TC_<nnn>` (đã chốt 02-12-2026).

## 1. Danh mục module

| Module | Prefix TC ID (đã chiếm) | Nền tảng | Số TC | Index | Cập nhật |
|---|---|---|---|---|---|
| `AUTH` Đăng nhập · Đăng ký | `CB_AUTH_TC_` (001→054) | Web 54 | 54 | [auth/TEST_CASES_AUTH_SUMMARY.md](auth/TEST_CASES_AUTH_SUMMARY.md) | 02-12-2026 |
| Các module còn lại (`HOME` `MOVIE` `SHOW` `BOOK` `PAY` `CONC` `LOOKUP` `PROF` `DASH` `USER` `CHKIN`) | `CB_<MODULE>_TC_` — chưa dùng | — | 0 | — | — |

## 2. Độ phủ so với requirements

| Module | REQ có hiệu lực | REQ có TC | REQ chưa có TC |
|---|---|---|---|
| `AUTH` (web) | 43 (🟢29 · 🟡11 · ⚪3; không tính REQ-AUTH-17 Deprecated) | 41 | 2 (REQ-AUTH-43, 44 — chờ bổ sung) |

## 3. Cấu trúc thư mục chuẩn

```
docs/testcases/<module>/TEST_CASES_<TÊN_MODULE>_SUMMARY.md     ← index (không chứa dòng TC)
docs/testcases/<module>/<web|mobile|api>/test_cases_<module>_<nền-tảng>.md
docs/testcases/<module>/<nền-tảng>/parts/part_NN_<nền-tảng>_<slug>.md   ← khi > 50 TC (GỘP) hoặc > 40 TC (TÁCH)
docs/testcases/<module>/impact/ · review/
```

## 4. Kết quả thực thi

Chưa chạy lần nào. Kết quả nằm ở `docs/executions/<module>/<nền-tảng>/run_<timestamp>/`.

## 5. Quy trình sử dụng

`/generate-testcases-from-requirements` (sinh) → `/review-testcases` (chấm chất lượng) → `/generate-traceability-matrix` (RTM) → `/execute-test-cases` (chạy tay) → `/create-bug-report`. Requirements đổi → `/update-requirements-from-ticket` → `/update-testcases-from-impact`.

## 6. Nhật ký danh mục

| Ngày | Thay đổi |
|---|---|
| 02-12-2026 | Tạo danh mục. Sinh bộ TC `AUTH` × web: 50 TC (độ hạt GỘP) |
| 02-12-2026 | `AUTH` × web: áp ticket `AUTH-VAL-20261202` — sửa 27 TC, thêm TC 051–054 (54 TC); REQ-AUTH-43, 44 chưa có TC. Index đã vượt ngưỡng 50 TC GỘP, chưa tách `parts/` |
