import { useMemo, useState } from 'react';

import { Button, ErrorState, Icon, IconButton, Spinner, useScrollToElement } from '@/components/ui';
import { useMovies } from '@/features/movies';
import { useCinemas, type Showtime } from '@/features/showtimes';
import { useI18n } from '@/i18n';
import { formatDateTime, formatVnd } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { DataTable, type Column } from '../components/DataTable';
import { ShowtimeForm } from '../components/ShowtimeForm';
import { useAdminShowtimes, useDeleteShowtime, useSaveShowtime } from '../hooks';
import { useEditor } from '../useEditor';
import '../components/Admin.css';

export default function AdminShowtimesPage() {
  const { t, tError, locale } = useI18n();
  const showtimes = useAdminShowtimes();
  const movies = useMovies();
  const cinemas = useCinemas();
  const save = useSaveShowtime();
  const remove = useDeleteShowtime();
  const editor = useEditor<Showtime>();
  const [error, setError] = useState<string | null>(null);
  const formRef = useScrollToElement<HTMLDivElement>(editor.openKey);

  const fail = (e: unknown) => setError(tError(e instanceof ApiError ? e.code : 'unknown'));
  const { open, close } = editor;

  const columns = useMemo<Column<Showtime>[]>(
    () => [
      {
        key: 'movie',
        header: t('admin.f.movie'),
        sortValue: (s) => s.movie_title,
        render: (s) => s.movie_title,
      },
      {
        key: 'cinema',
        header: t('booking.cinema'),
        sortValue: (s) => `${s.cinema_name} ${s.room_name}`,
        render: (s) => `${s.cinema_name} – ${s.room_name}`,
      },
      {
        key: 'time',
        header: t('admin.f.startsAt'),
        sortValue: (s) => Date.parse(s.starts_at),
        render: (s) => formatDateTime(s.starts_at, locale),
      },
      {
        key: 'price',
        header: t('admin.table.price'),
        sortValue: (s) => s.price_vnd,
        render: (s) => formatVnd(s.price_vnd, locale),
      },
      {
        key: 'actions',
        header: '',
        render: (s) => (
          <div className="admin-table__actions">
            <IconButton
              icon="edit"
              label={t('common.edit')}
              onClick={() => {
                setError(null);
                open(s);
              }}
            />
            <IconButton
              icon="trash"
              label={t('common.delete')}
              variant="danger"
              onClick={() => {
                if (window.confirm(t('admin.confirmDelete'))) {
                  setError(null);
                  remove.mutate(s.id, { onError: fail });
                }
              }}
            />
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `fail`/`remove` ổn định theo ngữ cảnh
    [t, locale, open],
  );

  if (showtimes.isPending || movies.isPending || cinemas.isPending) return <Spinner />;
  if (showtimes.error || movies.error || cinemas.error || !movies.data || !cinemas.data) {
    return <ErrorState message={tError('unknown')} onRetry={() => void showtimes.refetch()} />;
  }

  const editing = editor.editing;

  return (
    <DataTable
      label={t('admin.nav.showtimes')}
      rows={showtimes.data ?? []}
      columns={columns}
      rowKey={(s) => s.id}
      defaultSort={{ key: 'time', dir: 'asc' }}
      searchText={(s) => `${s.movie_title} ${s.cinema_name} ${s.room_name}`}
      searchPlaceholder={t('admin.showtimes.search')}
      toolbar={
        <>
          <Button
            className="btn--with-icon"
            onClick={() => {
              setError(null);
              open('new');
            }}
          >
            {t('common.add')}
            <Icon name="plus" />
          </Button>
          {error && editing === null ? <p className="admin-error">{error}</p> : null}
        </>
      }
      beforeTable={
        editing !== null ? (
          <div ref={formRef} className="admin-form-anchor">
            <ShowtimeForm
              key={editing === 'new' ? 'new' : editing.id}
              initial={editing === 'new' ? null : editing}
              movies={movies.data}
              cinemas={cinemas.data}
              busy={save.isPending}
              error={error}
              onCancel={close}
              onSubmit={(input) => {
                setError(null);
                save.mutate(
                  { id: editing === 'new' ? null : editing.id, input },
                  { onSuccess: close, onError: fail },
                );
              }}
            />
          </div>
        ) : null
      }
    />
  );
}
