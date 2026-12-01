/** Chuẩn hoá để tìm kiếm: bỏ dấu tiếng Việt, đ → d, về chữ thường. "Đêm Không Ngủ" → "dem khong ngu". */
export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
}
