export type ComboKind = 'popcorn' | 'drink' | 'combo';
export const COMBO_KINDS: ComboKind[] = ['popcorn', 'drink', 'combo'];

/** Dữ liệu combo (tên, mô tả do admin nhập: chỉ render dạng text). */
export interface Combo {
  id: number;
  name: string;
  description: string;
  price_vnd: number;
  kind: ComboKind;
  hue: number;
  is_active: boolean;
  sort_order: number;
  /** 0 = chưa có ảnh (dùng hình minh hoạ tự sinh). */
  image_version: number;
}

export type ComboInput = Omit<Combo, 'id' | 'image_version'>;

/** URL ảnh combo công khai (cùng origin), kèm version; undefined nếu chưa có ảnh. */
export function comboImageUrl(combo: Pick<Combo, 'id' | 'image_version'>): string | undefined {
  return combo.image_version
    ? `/api/v1/concessions/${combo.id}/image?v=${combo.image_version}`
    : undefined;
}

export const MAX_COMBO_QTY = 10;
