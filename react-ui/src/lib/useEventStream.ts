import { useEffect, useRef } from 'react';

import { API_BASE } from './http';

/**
 * Nghe kênh thời gian thực (Server-Sent Events) của backend. Sự kiện chỉ là tín hiệu "có thay đổi";
 * dữ liệu vẫn lấy qua API thường (có kiểm tra quyền), nên `onChange` thường là `invalidateQueries`.
 *
 * - Tự nối lại khi mất kết nối (trình duyệt lo); mỗi lần nối lại gọi `onChange` để bù những thay đổi đã lỡ.
 * - Lỗi 401/403/404 khi mở kênh thì trình duyệt đóng hẳn, không thử lại vô hạn.
 * - `path` là null → không mở kênh (ví dụ id chưa hợp lệ).
 */
export function useEventStream(path: string | null, onChange: () => void): void {
  const handler = useRef(onChange);
  useEffect(() => {
    handler.current = onChange;
  });

  useEffect(() => {
    if (!path || typeof EventSource === 'undefined') return;
    const source = new EventSource(`${API_BASE}${path}`, { withCredentials: true });
    let first = true;
    // `ready` gửi ngay khi nối: lần đầu bỏ qua (dữ liệu vừa tải), các lần sau là nối lại → tải lại.
    source.addEventListener('ready', () => {
      if (first) first = false;
      else handler.current();
    });
    source.addEventListener('changed', () => handler.current());
    return () => source.close();
  }, [path]);
}
