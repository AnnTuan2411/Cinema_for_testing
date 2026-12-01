/**
 * Header bảo mật dùng chung cho dev server, preview server (vite.config.ts) và
 * scripts/security-check.mjs (qua file này sau khi build). Xem requirement/bao-mat/security.md.
 *
 * - SEC-CJ-001/002: X-Frame-Options DENY + CSP frame-ancestors 'none' => không trang nào nhúng được app.
 * - SEC-XSS-003: CSP nghiêm ngặt cho bản build (không inline script/style, không eval).
 */
export const baseHeaders: Record<string, string> = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

export const pageCsp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

/** Dev server cần script inline của HMR nên chỉ áp frame-ancestors; vẫn chặn nhúng khung. */
export const devHeaders: Record<string, string> = {
  ...baseHeaders,
  'Content-Security-Policy': "frame-ancestors 'none'",
};

export const previewHeaders: Record<string, string> = {
  ...baseHeaders,
  'Content-Security-Policy': pageCsp,
};
