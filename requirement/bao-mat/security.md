# security – Bảo mật

Hai yêu cầu bắt buộc của chủ dự án, **phải tự kiểm tra sau mỗi lần build**.

## SEC-XSS – Chống XSS
> Dữ liệu người dùng được hiển thị ở dạng văn bản chuẩn, không bao giờ tự chạy code.

| Mã | Yêu cầu |
|----|---------|
| SEC-XSS-001 | Frontend chỉ render dữ liệu qua JSX (`{value}`), tự escape. **Cấm** `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, `javascript:` URL |
| SEC-XSS-002 | Không tạo `href`/`src` từ dữ liệu người dùng. Poster là placeholder sinh bằng CSS |
| SEC-XSS-003 | CSP nghiêm ngặt: `script-src 'self'`, không `unsafe-inline`/`unsafe-eval`, `object-src 'none'`, `base-uri 'self'` |
| SEC-XSS-004 | Backend trả JSON với `Content-Type: application/json` + `X-Content-Type-Options: nosniff` |
| SEC-XSS-005 | Backend chuẩn hoá Unicode (NFC), loại ký tự điều khiển, validate họ tên bằng whitelist |
| SEC-XSS-006 | Token phiên trong cookie `HttpOnly` (XSS không đọc được) |
| SEC-XSS-007 | Font tự host (không CDN) để CSP chặt |

## SEC-CJ – Chống clickjacking
> Không trang web nào khác được nhúng ứng dụng vào trang của họ.

| Mã | Yêu cầu |
|----|---------|
| SEC-CJ-001 | Mọi phản hồi (HTML, API, 404, tĩnh) có `X-Frame-Options: DENY` |
| SEC-CJ-002 | Mọi phản hồi có `Content-Security-Policy: … frame-ancestors 'none'` |
| SEC-CJ-003 | `index.html` có lớp dự phòng (frame-guard): ẩn trang nếu `window.top !== window.self` (file ngoài, tương thích CSP) |
| SEC-CJ-004 | Header áp dụng cả ở dev server, preview server (Vite) và backend FastAPI |

## SEC-UP – Tải ảnh (avatar, poster phim, ảnh combo)
Cùng một bộ xử lý ảnh (`core/images.py`) cho cả ba loại; poster và ảnh combo chỉ admin tải lên (giới hạn 4 MB), avatar 2 MB. Ảnh công khai (poster/combo) có `Cache-Control: public, immutable` vì URL kèm `?v=<version>`.

- Không tin `Content-Type`/đuôi file: mở bằng Pillow, chỉ nhận PNG/JPEG/WebP; SVG/GIF/định dạng lạ bị từ chối.
- Giới hạn 2 MB khi **đọc luồng** (không nạp cả thân request trước), giới hạn số điểm ảnh chống "decompression bomb".
- Luôn **mã hoá lại** (WebP 256×256) nên mọi metadata/payload nhúng bị loại; chỉ lưu bản đã nén.
- Phục vụ với `Content-Type: image/webp` + `nosniff`, chỉ chủ tài khoản; không có đường dẫn file do người dùng điều khiển (lưu CSDL, không ghi đĩa).

## Ngoại lệ có kiểm soát: Swagger UI (chỉ dev)
`/api/v1/docs` chỉ tồn tại khi `APP_ENV` khác `production`, có CSP riêng cho phép script/CSS từ `cdn.jsdelivr.net`. **Vẫn** `X-Frame-Options: DENY` và `frame-ancestors 'none'`; mọi đường dẫn khác giữ CSP chặt (có test). Nút "Try it out" với request ghi (POST/PUT/DELETE) sẽ bị chặn bởi CSRF vì Swagger không gửi `X-Requested-With`; request GET dùng được.

## SEC-CSRF (bổ sung)
- Cookie `SameSite=Lax`; mọi request ghi (`POST/PUT/PATCH/DELETE`) phải có header `X-Requested-With: XMLHttpRequest` và `Origin` hợp lệ nếu có.

## Tự kiểm tra
| Công cụ | Nơi chạy | Kiểm tra gì |
|---------|----------|-------------|
| `react-ui/scripts/security-check.mjs` (tự chạy cuối `npm run build`) | react-ui | Quét mã nguồn tìm API cấm; kiểm tra `dist/index.html` (CSP, frame-guard, không inline script); khởi động `vite preview` thật và xác minh header `X-Frame-Options`/`frame-ancestors` |
| `react-ui/src/**/*.test.tsx` (`npm test`) | react-ui | Render payload XSS, khẳng định hiển thị dạng text, không tạo phần tử/handler |
| `backend-python/tests/test_security.py` (`pytest`) | backend | Header chống nhúng trên mọi loại phản hồi, JSON nosniff, payload XSS bị từ chối/được trả nguyên văn, CSRF |

Build/test thất bại nếu bất kỳ kiểm tra nào không đạt.
