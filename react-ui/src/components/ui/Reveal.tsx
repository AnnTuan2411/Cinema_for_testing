import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, type ReactNode } from 'react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface RevealProps {
  children: ReactNode;
  /** Nếu có: animate từng phần tử con khớp selector (stagger) thay vì cả khối. */
  stagger?: string;
  className?: string;
}

/** Hiện dần khi cuộn tới. Tôn trọng prefers-reduced-motion. Không chứa logic nghiệp vụ. */
export function Reveal({ children, stagger, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const targets = stagger ? el.querySelectorAll(stagger) : [el];
      if (targets.length === 0) return;
      gsap.from(targets, {
        autoAlpha: 0,
        y: 36,
        duration: 0.9,
        ease: 'power3.out',
        stagger: stagger ? 0.07 : 0,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    },
    { scope: ref, dependencies: [stagger, children] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
