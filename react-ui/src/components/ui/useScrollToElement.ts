import { useEffect, useRef, type RefObject } from 'react';

import { useLenis } from '@/app/providers/useLenis';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

/**
 * ADM-014: khi `openKey` đổi sang một giá trị khác null (mở form Thêm mới/Sửa), cuộn trang tới phần tử
 * và đưa con trỏ vào ô nhập đầu tiên. Chừa chỗ cho header cố định; mượt (Lenis nếu có), tắt hiệu ứng khi
 * người dùng chọn `prefers-reduced-motion`.
 */
export function useScrollToElement<T extends HTMLElement>(
  openKey: string | number | null,
): RefObject<T | null> {
  const ref = useRef<T>(null);
  const lenis = useLenis();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (openKey === null) return undefined;
    // Chờ form hiển thị xong (một khung hình) rồi mới đo vị trí.
    const frame = window.requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      const header = document.querySelector('.header')?.getBoundingClientRect().height ?? 68;
      const top = el.getBoundingClientRect().top + window.scrollY - header - 16;
      if (lenis)
        lenis.scrollTo(Math.max(0, top), { duration: reduced ? 0 : 0.9, immediate: reduced });
      else window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
      el.querySelector<HTMLElement>(
        'input:not([type=file]):not([disabled]), textarea, [role=combobox]',
      )?.focus({
        preventScroll: true,
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [openKey, lenis, reduced]);

  return ref;
}
