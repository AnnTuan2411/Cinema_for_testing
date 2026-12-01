import { useState, type CSSProperties } from 'react';

import './Avatar.css';

interface AvatarProps {
  name: string;
  /** URL ảnh nội bộ (cùng origin); không có thì hiện chữ cái đầu. */
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Ảnh chỉ để trang trí khi đã có tên bên cạnh. */
  decorative?: boolean;
}

/** Màu nền ổn định theo tên (cùng tên → cùng màu). */
function hueFromName(name: string): number {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 360;
  return hash;
}

/** Avatar tròn (UI-012). `name` chỉ được render dạng text. */
export function Avatar({ name, src, size = 'md', decorative = false }: AvatarProps) {
  const [broken, setBroken] = useState<string | null>(null);
  const showImage = Boolean(src) && broken !== src;
  const initial = Array.from(name.trim())[0]?.toUpperCase() ?? '?';

  return (
    <span
      className={`avatar avatar--${size}`}
      style={{ '--avatar-hue': hueFromName(name) } as CSSProperties}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative ? true : undefined}
    >
      {showImage ? (
        <img src={src} alt="" onError={() => setBroken(src ?? null)} draggable={false} />
      ) : (
        <span className="avatar__initial" aria-hidden="true">
          {initial}
        </span>
      )}
    </span>
  );
}
