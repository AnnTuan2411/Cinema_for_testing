import { useQueryClient } from '@tanstack/react-query';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

import { useI18n } from '@/i18n';
import { useEventStream } from '@/lib/useEventStream';

import './Admin.css';

const LINKS = [
  { to: '/admin', key: 'admin.nav.overview', end: true },
  { to: '/admin/movies', key: 'admin.nav.movies', end: false },
  { to: '/admin/showtimes', key: 'admin.nav.showtimes', end: false },
  { to: '/admin/combos', key: 'admin.nav.combos', end: false },
  { to: '/admin/users', key: 'admin.nav.users', end: false },
  { to: '/admin/checkin', key: 'admin.nav.checkin', end: false },
  { to: '/admin/bookings', key: 'admin.nav.bookings', end: false },
] as const;

export function AdminLayout() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const queryClient = useQueryClient();
  // Thời gian thực: có đơn mới / thanh toán / hết hạn / check-in thì tổng quan, danh sách đặt vé tự cập nhật
  useEventStream('/stream/admin', () => {
    void queryClient.invalidateQueries({ queryKey: ['admin'] });
  });
  return (
    <div className="container page admin">
      <p className="eyebrow">{t('admin.title')}</p>
      <nav className="admin__nav" aria-label={t('admin.title')}>
        {LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end}>
            {t(link.key)}
          </NavLink>
        ))}
      </nav>
      {/* key theo đường dẫn: rời một phần rồi quay lại thì bảng (sắp xếp, tìm kiếm, trang) và form luôn về mặc định */}
      <Outlet key={pathname} />
    </div>
  );
}
