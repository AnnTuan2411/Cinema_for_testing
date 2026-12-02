import type { TranslationKey } from '@/i18n';

/** Quy tắc ô nhập (khớp backend `core/types.py`): ô ngắn 8–20, ô nội dung/mô tả 8–200. */

export const SHORT_MIN = 8;
export const SHORT_MAX = 20;
export const TEXT_MIN = 8;
export const TEXT_MAX = 200;

const NAME_CHARS = /^[\p{L}' -]+$/u;
const LETTER = /\p{L}/u;

/** Bỏ khoảng trắng thừa ở đầu/cuối, gộp khoảng trắng liên tiếp thành một. */
export function normalizeName(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

/** Trả về khoá i18n của lỗi, hoặc `null` nếu hợp lệ. */
export function validateFullName(raw: string): TranslationKey | null {
  const value = normalizeName(raw);
  if (!value) return 'validation.nameRequired';
  if (!NAME_CHARS.test(value) || !value.split(' ').every((part) => LETTER.test(part))) {
    return 'validation.nameChars';
  }
  if (value.length < SHORT_MIN || value.length > SHORT_MAX) return 'validation.nameLength';
  return null;
}

export function validateEmailLength(raw: string): TranslationKey | null {
  const length = raw.trim().length;
  return length < SHORT_MIN || length > SHORT_MAX ? 'validation.emailLength' : null;
}

export function validateNewPassword(value: string): TranslationKey | null {
  return value.length < SHORT_MIN || value.length > SHORT_MAX ? 'validation.passwordLength' : null;
}

/** Nội dung/mô tả: 8–200 ký tự; `optional` cho phép để trống. */
export function validateContent(raw: string, optional = false): TranslationKey | null {
  const length = raw.trim().length;
  if (optional && length === 0) return null;
  return length < TEXT_MIN || length > TEXT_MAX ? 'validation.contentLength' : null;
}
