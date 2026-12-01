/** localStorage có thể ném lỗi (chế độ riêng tư, bị chặn): luôn bọc try/catch. KHÔNG lưu token ở đây. */
export function readPreference(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writePreference(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* bỏ qua */
  }
}
