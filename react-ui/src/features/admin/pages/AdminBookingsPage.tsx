import { useMemo } from 'react';

import { ErrorState, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import { formatDateTime, formatVnd } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { DataTable, type Column } from '../components/DataTable';
import { useAdminBookings } from '../hooks';
import type { AdminBooking } from '../types';
import '../components/Admin.css';

export default function AdminBookingsPage() {
  const { t, tError, locale } = useI18n();
  const { data, isPending, error, refetch } = useAdminBookings();

  const columns = useMemo<Column<AdminBooking>[]>(
    () => [
      {
        key: 'code',
        header: t('booking.ticketCode'),
        sortValue: (b) => b.ticket_code,
        render: (b) => b.ticket_code,
      },
      {
        key: 'user',
        header: t('admin.user'),
        sortValue: (b) => b.user_email,
        render: (b) => (
          <>
            {b.is_guest ? t('admin.guest') : b.user_name}
            <br />
            <span className="admin-note">{b.user_email}</span>
          </>
        ),
      },
      {
        key: 'movie',
        header: t('admin.f.movie'),
        sortValue: (b) => b.showtime.movie_title,
        render: (b) => b.showtime.movie_title,
      },
      {
        key: 'time',
        header: t('booking.time'),
        sortValue: (b) => Date.parse(b.showtime.starts_at),
        render: (b) => formatDateTime(b.showtime.starts_at, locale),
      },
      {
        key: 'seats',
        header: t('booking.seats'),
        sortValue: (b) => b.seat_codes.join(', '),
        render: (b) => b.seat_codes.join(', '),
      },
      {
        key: 'total',
        header: t('booking.total'),
        sortValue: (b) => b.total_vnd,
        render: (b) => formatVnd(b.total_vnd, locale),
      },
      {
        key: 'status',
        header: t('movies.statusLabel'),
        sortValue: (b) => t(`booking.status.${b.status}`),
        render: (b) => t(`booking.status.${b.status}`),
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
      label={t('admin.nav.bookings')}
      rows={data}
      columns={columns}
      rowKey={(b) => b.id}
      searchText={(b) =>
        `${b.ticket_code} ${b.showtime.movie_title} ${b.showtime.cinema_name} ${b.user_name} ${b.user_email}`
      }
      searchPlaceholder={t('admin.bookings.search')}
    />
  );
}
