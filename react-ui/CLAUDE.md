# CLAUDE.md – react-ui/

Luật cho frontend React + Vite + TypeScript. Yêu cầu gốc: `../requirement/` (chia thư mục con theo nhóm, tra ở `../requirement/README.md`).

## Cấu trúc (không phá vỡ)
```
src/
├─ main.tsx
├─ app/            # App, router, providers (Query, Auth, I18n, SmoothScroll)
├─ components/
│   ├─ layout/     # Header, Footer, RootLayout, PageTransition
│   ├─ ui/         # Button, Field, Spinner, Poster, StateMessage… (không biết nghiệp vụ)
│   └─ reactbits/  # component React Bits (giữ nguyên nguồn, ghi chú nguồn ở đầu file)
├─ features/<tên>/ # MỖI FEATURE MỘT THƯ MỤC: home, auth, profile, membership, concessions, movies, showtimes, booking, payment, admin
│   ├─ api.ts      # gọi HTTP
│   ├─ types.ts
│   ├─ hooks.ts    # TanStack Query
│   ├─ components/
│   └─ pages/
├─ lib/            # http client, format, env
├─ i18n/           # vi.ts, en.ts, provider
└─ styles/         # tokens.css, global.css
scripts/security-check.mjs
```

## Quy tắc
1. **Không gộp feature.** Feature không import file nội bộ của feature khác; chia sẻ qua `components/`, `lib/` hoặc `index.ts` của feature.
2. Mỗi component một file (`Name.tsx` + `Name.css`), PascalCase. Hook bắt đầu bằng `use`. Không dùng `any`.
3. Mọi chuỗi giao diện đi qua `useI18n().t('khóa')`; thêm khoá vào **cả** `vi.ts` và `en.ts`.
4. Style: CSS thuần theo token trong `styles/tokens.css`; không inline `<style>`, không Tailwind. Không hard-code màu.
5. Chuyển động: GSAP trong `useGSAP`-kiểu hook riêng + `gsap.context().revert()`; Lenis chỉ ở `SmoothScrollProvider`; tôn trọng `prefers-reduced-motion`.
6. React Bits: copy vào `components/reactbits/`, không sửa logic; cần tuỳ biến thì bọc ngoài.
7. Format: Prettier (`npm run format`), ESLint (`npm run lint`) sạch.

- Dropdown dùng `components/ui/Select`, chọn ngày dùng `DatePicker`; **không dùng `<select>` gốc** trong giao diện. **Không thêm thư viện chèn `<style>`/script nội tuyến** (CSP chặn): sau khi thêm thư viện UI, mở trang thật và kiểm tra console không có vi phạm CSP.

## Bảo mật bắt buộc (xem `../requirement/bao-mat/security.md`)
- **Cấm**: `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, URL `javascript:`. Chỉ render dữ liệu bằng JSX.
- Không tạo `href`/`src` từ dữ liệu người dùng.
- Không lưu token ở `localStorage`/`sessionStorage` (phiên nằm ở cookie HttpOnly).
- Không thêm script/style inline vào `index.html` (CSP chặn). Cần script → file riêng ở `public/`.
- Mọi request ghi gửi header `X-Requested-With: XMLHttpRequest` (đã có trong `lib/http.ts`).
- `npm run build` **tự chạy** `scripts/security-check.mjs`; thất bại thì không được coi là build xong. Không tắt bước này.

## Lệnh
```powershell
npm install
npm run dev        # http://localhost:5173 (proxy /api → 127.0.0.1:8000)
npm run build      # tsc + vite build + security-check
npm test           # vitest (gồm test XSS)
npm run lint ; npm run format
```

## Khi hoàn thành việc
Ghi một dòng vào `MEMORY.md`.
