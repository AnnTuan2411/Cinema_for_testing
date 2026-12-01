# payments – Thanh toán giả lập

Module backend: `payments`. Frontend: `features/payment`.

## Yêu cầu chức năng
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| PAY-001 | Chọn phương thức: `card`, `ewallet`, `bank_transfer` | P0 |
| PAY-002 | Xác nhận thanh toán giả lập → đơn chuyển `paid` | P0 |
| PAY-003 | Hiển thị vé điện tử (mã vé, phim, suất, ghế) sau khi thanh toán | P0 |
| PAY-004 | Không đưa ra bước thanh toán đơn đã `paid`/`expired`/`cancelled` | P0 |

> Cập nhật: với đơn của khách, `POST /payments` bắt buộc thêm `email` + `pin` (6 chữ số); xem [guest-checkout.md](guest-checkout.md). PIN không phải thông tin tài chính.

## Quy tắc
- **Không thu thập số thẻ, CVV, tài khoản ngân hàng** – đây chỉ là mô phỏng; giao diện ghi rõ "Thanh toán giả lập".
- Số tiền lấy từ `booking.total_vnd` ở server.
- Một đơn chỉ có một thanh toán thành công (409 `already_paid`).
- Chỉ chủ đơn được thanh toán.

## API (`/api/v1`, yêu cầu đăng nhập)
`POST /payments` body `{ booking_id, method }` → 201 `PaymentOut { id, booking_id, method, amount_vnd, status, reference, created_at }`

## Mở rộng sau
Tích hợp cổng thật (VNPay/MoMo) qua interface `PaymentGateway` – chưa làm.
