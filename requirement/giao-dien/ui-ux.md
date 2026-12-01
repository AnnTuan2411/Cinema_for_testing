# ui-ux – Giao diện & chuyển động

Frontend: `react-ui/src/components`, `react-ui/src/app`, `react-ui/src/styles`.

## Phong cách
**Vé giấy / poster rạp cổ điển** (đổi từ "tối điện ảnh" ngày 2026-11-26): nền giấy vé xám xanh, hai màu mực in offset là navy và đỏ, viền mực 2px, bóng cứng lệch như lỗi lệch bản in, góc gần vuông, đường răng cưa ở vé/cuống vé, poster minh hoạ in hai màu với chấm bán sắc. Header và footer là dải navy. Tránh vẻ "AI template": không gradient tím-xanh mặc định, không thẻ bo tròn đồng loạt, không emoji trang trí.

## Công cụ
| Công cụ | Vai trò |
|---------|---------|
| **Lenis** | Cuộn mượt toàn trang; tích hợp `gsap.ticker` + `ScrollTrigger`; tắt khi `prefers-reduced-motion` |
| **GSAP** (+ ScrollTrigger) | Hiệu ứng vào trang, reveal khi cuộn, chuyển trang, stagger lưới phim |
| **React Bits** | Component hiệu ứng (SplitText, BlurText, CountUp, Magnet, SpotlightCard, Aurora…) đặt trong `components/reactbits/` |

## Yêu cầu
| Mã | Mô tả | Ưu tiên |
|----|-------|---------|
| UI-001 | Trang chủ: hero có Aurora + tiêu đề SplitText, lưới phim reveal khi cuộn | P0 |
| UI-002 | Thẻ phim dùng SpotlightCard, nút chính dùng Magnet | P1 |
| UI-003 | Sơ đồ ghế: màn hình cong, ghế có trạng thái rõ (trống/đang chọn/đã giữ/đã bán/VIP), tương tác bàn phím; **mọi ghế cùng kích thước, không có hiệu ứng phóng to/thu nhỏ** | P0 |
| UI-004 | Chuyển trang mượt (GSAP), không giật | P1 |
| UI-005 | Tôn trọng `prefers-reduced-motion`: tắt Lenis và hiệu ứng nặng | P0 |
| UI-006 | Responsive từ 360px; không cuộn ngang | P0 |
| UI-007 | Truy cập được: focus rõ, nhãn form, tương phản đủ, ghế có `aria-label` | P0 |
| UI-008 | Trạng thái tải/lỗi/rỗng rõ ràng cho mọi danh sách | P0 |
| UI-009 | Font tự host, đủ dấu tiếng Việt: Anton (tiêu đề kiểu poster; h1/h2 viết hoa), Be Vietnam Pro (nội dung), Space Mono (chỉ cho số liệu in trên vé: mã vé, số ghế) | P0 |
| UI-016 | Chuyển động giảm còn **một điểm nhấn**: tiêu đề hero hiện từng từ khi tải. Bỏ nền Aurora, nút Magnet, đèn rọi theo chuột trên thẻ phim; hover thẻ phim chỉ đổi bóng cứng. Lenis giữ nguyên. Luôn tôn trọng `prefers-reduced-motion` | P1 |
| UI-017 | Tấm vé hero có **ảnh nền xoay vòng** (3 ảnh): tự đổi mỗi 7 giây hoặc người dùng bấm chấm để chọn; ảnh in đơn sắc mờ để chữ đọc rõ; tạm dừng khi rê chuột/focus; không tự đổi khi người dùng giảm chuyển động | P1 |

| UI-010 | Dropdown dùng `Select` tuỳ biến (dựng trên Popover của Radix theo mẫu ARIA combobox/listbox): bàn phím đầy đủ (↑ ↓ Home End Enter Space Esc, gõ chữ để nhảy), nền tối, mục đang chọn có dấu tích; **không** dùng `<select>` gốc ở giao diện người dùng. **Không dùng Radix Select** vì nó chèn thẻ `<style>` nội tuyến bị CSP chặn | P0 |
| UI-011 | Chọn ngày dùng `DatePicker` (react-day-picker trong popover): chọn tháng/năm bằng dropdown (ngày sinh), tiếng Việt/Anh theo ngôn ngữ, nhập được bằng bàn phím, nút xoá | P0 |
| UI-012 | Avatar tròn cạnh tên người dùng trên header; chưa có ảnh thì chữ cái đầu trên nền màu ổn định theo tên | P0 |

| UI-013 | Danh sách phim **đều nhau**: mọi thẻ trong lưới cao và rộng bằng nhau; poster luôn tỉ lệ 2:3 dù ảnh gốc to/nhỏ; tên phim và thể loại giữ chỗ cố định 2 dòng (dài hơn thì cắt `…`, có tooltip), hàng độ tuổi · thời lượng · điểm luôn một dòng | P0 |
| UI-014 | Khung nội dung rộng: `--max` 1560px (≥1800px: 1700px; ≥2200px: 2040px) | P1 |
| UI-015 | Lưới phim **cố định số cột**, chia đều: máy tính (>1000px) **4 phim/hàng**; ≤1000px: 3; ≤720px: 2; ≤420px: 1. Không dùng `auto-fill` nên khung rộng ra cũng không tự thêm thành 5–6 cột. Áp dụng cho Trang chủ và trang Phim (cùng `MovieGrid`) | P0 |

## Quy tắc code
- Mỗi hiệu ứng nằm trong hook/component riêng, dọn dẹp bằng `gsap.context().revert()`.
- Không đặt logic nghiệp vụ trong component hiệu ứng.
