import { useMemo } from 'react';

import { ErrorState, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { DataTable, type Column } from '../components/DataTable';
import { useAdminUsers } from '../hooks';
import type { AdminUser } from '../types';
import '../components/Admin.css';

/** ADM-007: danh sách người dùng CHỈ XEM. Cố ý không có nút sửa/xoá/khoá. */
export default function AdminUsersPage() {
  const { t, tError, locale } = useI18n();
  const { data, isPending, error, refetch } = useAdminUsers('');

  const columns = useMemo<Column<AdminUser>[]>(
    () => [
      {
        key: 'name',
        header: t('auth.fullName'),
        sortValue: (u) => u.full_name,
        render: (u) => u.full_name,
      },
      { key: 'email', header: t('auth.email'), sortValue: (u) => u.email, render: (u) => u.email },
      {
        key: 'phone',
        header: t('profile.phone'),
        sortValue: (u) => u.phone,
        render: (u) => u.phone ?? '—',
      },
      {
        key: 'birth',
        header: t('profile.birthDate'),
        sortValue: (u) => u.birth_date,
        render: (u) => (u.birth_date ? formatDate(u.birth_date, locale) : '—'),
      },
      {
        key: 'gender',
        header: t('profile.gender'),
        sortValue: (u) => (u.gender ? t(`profile.gender.${u.gender}`) : null),
        render: (u) => (u.gender ? t(`profile.gender.${u.gender}`) : '—'),
      },
      {
        key: 'role',
        header: t('admin.users.role'),
        sortValue: (u) => u.role,
        render: (u) => (
          <span className="admin-badge">
            {u.role === 'admin' ? t('nav.admin') : t('admin.users.customer')}
          </span>
        ),
      },
    ],
    [t, locale],
  );

  if (isPending) return <Spinner />;
  if (error || !data) {
    return (
      <ErrorState
        message={tError(error instanceof ApiError ? error.code : 'unknown')}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <DataTable
      label={t('admin.nav.users')}
      rows={data}
      columns={columns}
      rowKey={(u) => u.id}
      searchText={(u) => `${u.full_name} ${u.email} ${u.phone ?? ''}`}
      searchPlaceholder={t('admin.users.search')}
      beforeTable={<p className="admin-note">{t('admin.users.readonly')}</p>}
    />
  );
}
