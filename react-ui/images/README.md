# react-ui/images

Ảnh dùng làm **ảnh minh hoạ combo bắp nước** (nền sáng, xô bắp + ly nước có đá, thương hiệu CineBook). Đây là ảnh **vẽ vector** (không phải ảnh chụp thật), tỉ lệ 4:3, 1200×900 px.

```
images/
└─ combos/
   ├─ combo-solo.png        ← Combo Solo (1 bắp vừa + 1 nước)
   ├─ combo-doi.png         ← Combo Đôi (1 bắp lớn + 2 nước)
   ├─ combo-gia-dinh.png    ← Combo Gia Đình (2 bắp lớn + 4 nước)
   ├─ bap-pho-mai.png       ← Bắp Phô Mai
   ├─ bap-caramel.png       ← Bắp Caramel
   ├─ nuoc-ngot-lon.png     ← Nước Ngọt Lớn
   └─ svg/                  ← bản vector gốc (sửa được bằng Inkscape/Figma/trình soạn thảo)
```

## Dùng ảnh trong web
Thư mục này **không** được đóng gói vào bản build. Để combo trên web hiển thị ảnh:

1. Đăng nhập admin → **Quản trị → Combo** → bấm **Sửa** ở combo tương ứng.
2. Ở ô **Ảnh combo** bấm **Chọn ảnh**, chọn file trong `images/combos/` (cùng tên với combo) → **Lưu**.

Server sẽ xác thực, cắt và nén lại thành WebP 480×360 rồi lưu vào CSDL (xem `requirement/dat-ve/concessions.md` CON-010).

## Ghi chú
- Ảnh được tạo bằng script vẽ SVG (xô bắp, ly có đá/ống hút, hạt bắp sinh ngẫu nhiên có seed cố định) rồi xuất PNG.
- Không chứa logo/nhãn hiệu của hãng khác.
