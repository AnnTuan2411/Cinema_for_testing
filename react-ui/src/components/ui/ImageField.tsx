import { useEffect, useRef, useState, type ChangeEvent } from 'react';

import { useI18n } from '@/i18n';

import { Button } from './Button';
import './ImageField.css';

export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

interface ImageFieldProps {
  label: string;
  hint: string;
  aspect: 'poster' | 'wide';
  /** Ảnh đang có trên máy chủ (URL cùng origin), nếu có. */
  currentUrl?: string;
  /** Ảnh vừa chọn, chưa tải lên. */
  file: File | null;
  /** Đã bấm xoá ảnh đang có. */
  removed: boolean;
  onPick: (file: File) => void;
  onRemove: () => void;
}

/**
 * Chọn/đổi/xoá ảnh (ADM-009). Xem trước bằng data: URL (CSP không cho blob:).
 * Kiểm tra sơ bộ ở client; máy chủ xác thực lại và nén ảnh.
 */
export function ImageField({
  label,
  hint,
  aspect,
  currentUrl,
  file,
  removed,
  onPick,
  onRemove,
}: ImageFieldProps) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return undefined;
    }
    let cancelled = false;
    const reader = new FileReader();
    reader.onload = () => {
      if (!cancelled && typeof reader.result === 'string') setPreview(reader.result);
    };
    reader.readAsDataURL(file);
    return () => {
      cancelled = true;
    };
  }, [file]);

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = '';
    if (!picked) return;
    if (!IMAGE_TYPES.includes(picked.type)) return setError(t('error.invalid_image'));
    if (picked.size > MAX_IMAGE_BYTES) return setError(t('error.image_too_large'));
    setError(null);
    onPick(picked);
  }

  const shown = file ? preview : removed ? null : (currentUrl ?? null);

  return (
    <div className="imagefield">
      <span className="imagefield__label">{label}</span>
      <div className="imagefield__row">
        <div className={`imagefield__box imagefield__box--${aspect}`}>
          {shown ? (
            <img src={shown} alt="" draggable={false} />
          ) : (
            <span className="imagefield__empty">{t('image.none')}</span>
          )}
        </div>
        <div className="imagefield__side">
          <p className="imagefield__hint">{hint}</p>
          <div className="imagefield__actions">
            <input
              ref={inputRef}
              type="file"
              accept={IMAGE_TYPES.join(',')}
              className="sr-only"
              tabIndex={-1}
              aria-label={label}
              onChange={onChange}
            />
            <Button size="sm" onClick={() => inputRef.current?.click()}>
              {shown ? t('image.change') : t('image.choose')}
            </Button>
            {shown ? (
              <Button variant="ghost" size="sm" onClick={onRemove}>
                {t('image.remove')}
              </Button>
            ) : null}
          </div>
          {error ? (
            <p className="imagefield__error" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
