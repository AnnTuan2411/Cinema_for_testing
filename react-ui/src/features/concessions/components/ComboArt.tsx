import type { CSSProperties } from 'react';

import type { ComboKind } from '../types';
import './Concessions.css';

interface ComboArtProps {
  kind: ComboKind;
  hue: number;
  /** Ảnh combo thật (cùng origin) do admin tải lên; không có thì dùng hình minh hoạ tự sinh. */
  src?: string;
}

/** Hình combo: ảnh thật hoặc minh hoạ SVG/CSS tự sinh; không dùng URL ảnh từ dữ liệu bên ngoài. */
export function ComboArt({ kind, hue, src }: ComboArtProps) {
  const safeHue = Number.isFinite(hue) ? Math.max(0, Math.min(359, Math.round(hue))) : 30;

  if (src) {
    return (
      <div
        className="comboart comboart--image"
        style={{ '--hue': safeHue } as CSSProperties}
        aria-hidden="true"
      >
        <img src={src} alt="" loading="lazy" draggable={false} />
      </div>
    );
  }

  return (
    <div className="comboart" style={{ '--hue': safeHue } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 120 90" width="100%" height="100%" role="presentation">
        {kind !== 'drink' ? (
          <g transform={kind === 'combo' ? 'translate(-14 2)' : 'translate(14 2)'}>
            <circle cx="46" cy="22" r="11" className="ca-pop" />
            <circle cx="62" cy="18" r="12" className="ca-pop" />
            <circle cx="76" cy="24" r="10" className="ca-pop" />
            <circle cx="54" cy="30" r="10" className="ca-pop ca-pop--2" />
            <circle cx="70" cy="31" r="10" className="ca-pop ca-pop--2" />
            <path d="M40 34h42l-6 48H46z" className="ca-bucket" />
            <path d="M52 34l1 48M62 34v48M72 34l-1 48" className="ca-stripe" />
          </g>
        ) : null}
        {kind !== 'popcorn' ? (
          <g transform={kind === 'combo' ? 'translate(18 4)' : 'translate(0 2)'}>
            <path d="M62 8l8-6" className="ca-straw" />
            <rect x="48" y="16" width="30" height="6" rx="3" className="ca-lid" />
            <path d="M51 22h24l-4 58H55z" className="ca-cup" />
            <path d="M53 40h20l-.8 12H53.8z" className="ca-label" />
          </g>
        ) : null}
      </svg>
    </div>
  );
}
