import { useEffect, useState } from 'react';

import { useI18n } from '@/i18n';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

import hero1 from '../assets/hero-1.webp';
import hero2 from '../assets/hero-2.webp';
import hero3 from '../assets/hero-3.webp';
import './HeroBackdrop.css';

const SLIDES = [hero1, hero2, hero3];
const INTERVAL_MS = 7000;

/**
 * Ảnh nền của vé hero: tự đổi sau vài giây, hoặc người dùng bấm chấm để chọn ảnh.
 * Ảnh được in đơn sắc mờ lên giấy (xem CSS) để chữ tiêu đề luôn đọc được.
 * Tự đổi tạm dừng khi rê chuột/đang focus vào chấm; tắt hẳn khi người dùng giảm chuyển động.
 */
export function HeroBackdrop() {
  const { t } = useI18n();
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduced || paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [reduced, paused, index]); // `index` trong deps: bấm chọn ảnh thì đếm lại 7 giây

  return (
    <>
      <div className="hero-bg" aria-hidden="true">
        {SLIDES.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            draggable={false}
            className={i === index ? 'is-on' : undefined}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        ))}
      </div>
      <div
        className="hero-bg__dots"
        role="group"
        aria-label={t('home.slides')}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {SLIDES.map((src, i) => (
          <button
            key={src}
            type="button"
            className={i === index ? 'is-on' : undefined}
            aria-label={t('home.slide', { n: i + 1 })}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </>
  );
}
