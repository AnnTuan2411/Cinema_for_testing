import { useCallback, useState } from 'react';

/**
 * Trạng thái form Thêm mới / Sửa của một trang admin. `token` tăng mỗi lần bấm Thêm/Sửa để
 * trang cuộn lên form NGAY CẢ khi bấm lại đúng dòng đang mở (ADM-014).
 */
export function useEditor<T>() {
  const [editing, setEditing] = useState<T | 'new' | null>(null);
  const [token, setToken] = useState(0);

  const open = useCallback((item: T | 'new') => {
    setEditing(item);
    setToken((n) => n + 1);
  }, []);
  const close = useCallback(() => setEditing(null), []);

  return { editing, open, close, openKey: editing === null ? null : token };
}
