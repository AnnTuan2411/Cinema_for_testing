import { gsap } from 'gsap';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

import { useLenis } from '@/app/providers/useLenis';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

/** UI-004: vào trang mượt, cuộn về đầu. Không dùng transform lâu dài (clearProps) để không phá sticky/fixed. */
export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const lenis = useLenis();
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    if (reduced || !ref.current) return undefined;
    const tween = gsap.fromTo(
      ref.current,
      { autoAlpha: 0, y: 18 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      },
    );
    return () => {
      tween.kill();
    };
  }, [pathname, lenis, reduced]);

  return <div ref={ref}>{children}</div>;
}
