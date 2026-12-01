# membership – Thẻ thành viên

Module backend: `memberships`. Frontend: `features/membership` (thẻ, bậc thang hạng), hiển thị trong trang Hồ sơ.

## Mục tiêu
Người dùng đăng ký thẻ thành viên miễn phí; hạng thẻ **tự lên theo tổng tiền vé đã thanh toán** và mỗi hạng được **giảm giá vé** tự động.

## Hạng thẻ và hạn mức (chủ dự án giao tự tính, đã duyệt)
| Hạng | Khoá | Chi tiêu tích luỹ từ | Giảm giá vé |
|------|------|----------------------|-------------|
| Đồng | `bronze` | 0 ₫ (mặc định khi đăng ký) | 0% |
| Bạc | `silver` | 1.000.000 ₫ | 3% |
| Vàng | `gold` | 3.000.000 ₫ | 5% |
| Kim cương | `diamond` | 8.000.000 ₫ | 8% |

Cơ sở: một vé ≈ 80.000 ₫ → Bạc sau ~13 vé, Vàng ~38 vé, Kim cương ~100 vé. Hạn mức nằm trong `memberships/tiers.py` (một chỗ duy nhất); đổi số ở đó và ở bảng này.

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| MEM-001 | Người dùng đăng nhập bấm "Đăng ký thẻ thành viên" → nhận thẻ hạng Đồng, có số thẻ duy nhất (`CB` + 10 số) | P0 |
| MEM-002 | Mỗi tài khoản chỉ có một thẻ (409 `already_member` nếu đăng ký lại) | P0 |
| MEM-003 | Hạng **tính động** từ tổng `total_vnd` các đơn **đã thanh toán** của tài khoản (không lưu hạng để khỏi lệch) | P0 |
| MEM-004 | Khi giữ ghế, nếu có thẻ: giảm `discount_percent` theo hạng hiện tại, **server tính**; lưu `subtotal_vnd`, `discount_percent`, `discount_vnd` vào đơn | P0 |
| MEM-005 | Khách (không đăng nhập) và người chưa đăng ký thẻ không được giảm giá | P0 |
| MEM-006 | Trang Hồ sơ hiển thị thẻ (màu theo hạng), chi tiêu tích luỹ, thanh tiến độ tới hạng kế tiếp, bậc thang 4 hạng | P0 |
| MEM-007 | Chọn ghế và vé điện tử hiển thị dòng giảm giá thành viên | P1 |
| MEM-009 | Thẻ thành viên **chỉ dành cho người dùng thường (`role=user`)**. Quản trị viên/nhân viên không đăng ký được (403 `membership_not_available`), không được giảm giá, trang Hồ sơ của họ không hiện phần thẻ; `GET /membership` trả `eligible=false` | P0 |
| MEM-010 | Giảm giá thành viên chỉ áp cho tiền vé, không áp cho combo bắp nước ([concessions.md](../dat-ve/concessions.md)) | P0 |
| MEM-008 | Giảm giá tính trên hạng **tại thời điểm giữ ghế**; đơn đã tạo không đổi khi lên hạng sau đó | P0 |

## Quy tắc
- `discount_vnd = tạm tính × % // 100` (số nguyên); `total_vnd = tạm tính − discount_vnd`. Thanh toán luôn lấy `total_vnd` từ server.
- Chi tiêu tính theo tiền **thực trả** (sau giảm giá).
- Vé đã huỷ / hết hạn / chưa thanh toán không tính vào chi tiêu.

## API (`/api/v1`, yêu cầu đăng nhập)
| Method | Đường dẫn | Ghi chú |
|--------|-----------|---------|
| GET | `/membership` | `{ registered, card_number, registered_at, tier, discount_percent, lifetime_spend_vnd, next_tier, next_threshold_vnd, remaining_vnd, progress_percent, tiers[] }` |
| POST | `/membership/register` | 201; 409 `already_member` |

## Tiêu chí chấp nhận
- Chưa đăng ký: `registered=false`, `discount_percent=0`, vẫn thấy bậc thang để biết quyền lợi.
- Chi tiêu 1.200.000 ₫ → hạng Bạc; đơn mới giảm 3%.
