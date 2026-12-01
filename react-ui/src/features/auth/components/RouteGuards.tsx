import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { Spinner } from '@/components/ui';

import { useAuth } from '../useAuth';

/** AUTH-005: route cần đăng nhập. Lưu nơi đang đứng để quay lại sau khi đăng nhập (AUTH-006). */
export function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

/**
 * ADM-016: route đặt vé / mua combo / vé của tôi — admin bị chặn ngay, chuyển về trang quản trị.
 * Khách (chưa đăng nhập) và người dùng thường vẫn vào được. Máy chủ vẫn trả 403 `admin_cannot_book`.
 */
export function RequireNotAdmin() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  return <Outlet />;
}

/** AUTH-005 / ADM-005: route chỉ dành cho admin. */
export function RequireAdmin() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin' }} />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
}
