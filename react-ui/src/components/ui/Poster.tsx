import type { CSSProperties } from 'react';

import './Poster.css';

interface PosterProps {
  title: string;
  hue: number;
  /** URL ảnh poster thật (cùng origin). Không có thì dùng poster minh hoạ tự sinh. */
  src?: string;
  className?: string;
}

/**
 * Poster: ảnh thật do admin tải lên, hoặc hình minh hoạ tự sinh bằng CSS từ `hue` (SEC-XSS-002).
 * `title` chỉ được render dưới dạng text node / thuộc tính an toàn.
 */
export function Poster({ title, hue, src, className = '' }: PosterProps) {
  const safeHue = Number.isFinite(hue) ? Math.max(0, Math.min(359, Math.round(hue))) : 20;

  if (src) {
    return (
      <div
        className={`poster poster--image ${className}`}
        style={{ '--hue': safeHue } as CSSProperties}
        role="img"
        aria-label={title}
      >
        <img src={src} alt="" loading="lazy" draggable={false} />
      </div>
    );
  }

  const initial = Array.from(title.trim())[0]?.toUpperCase() ?? '?';
  return (
    <div
      className={`poster ${className}`}
      style={{ '--hue': safeHue } as CSSProperties}
      role="img"
      aria-label={title}
    >
      <span className="poster__initial" aria-hidden="true">
        {initial}
      </span>
      <span className="poster__perfs" aria-hidden="true" />
      <span className="poster__title" aria-hidden="true">
        {title}
      </span>
    </div>
  );
}
