import { useMemo, useState } from 'react';

import {
  Button,
  ErrorState,
  Icon,
  IconButton,
  Poster,
  Spinner,
  useScrollToElement,
} from '@/components/ui';
import { posterUrl, useMovies, type Movie } from '@/features/movies';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { DataTable, type Column } from '../components/DataTable';
import { MovieForm } from '../components/MovieForm';
import { PartialSaveError, useDeleteMovie, useSaveMovie } from '../hooks';
import { useEditor } from '../useEditor';
import '../components/Admin.css';

export default function AdminMoviesPage() {
  const { t, tError, tGenre, locale } = useI18n();
  const movies = useMovies();
  const save = useSaveMovie();
  const remove = useDeleteMovie();
  const editor = useEditor<Movie>();
  const [error, setError] = useState<string | null>(null);
  const formRef = useScrollToElement<HTMLDivElement>(editor.openKey);

  const fail = (e: unknown) => setError(tError(e instanceof ApiError ? e.code : 'unknown'));
  const { open, close } = editor;

  const columns = useMemo<Column<Movie>[]>(
    () => [
      {
        key: 'title',
        header: t('admin.f.title'),
        className: 'admin-table__media',
        sortValue: (m) => m.title,
        render: (m) => (
          <>
            <span className="admin-thumb">
              <Poster title={m.title} hue={m.poster_hue} src={posterUrl(m)} />
            </span>
            <span>{m.title}</span>
          </>
        ),
      },
      {
        key: 'genres',
        header: t('movies.genre'),
        sortValue: (m) => m.genres.map(tGenre).join(', '),
        render: (m) => m.genres.map(tGenre).join(', '),
      },
      {
        key: 'release',
        header: t('admin.f.release'),
        sortValue: (m) => m.release_date,
        render: (m) => formatDate(m.release_date, locale),
      },
      {
        key: 'duration',
        header: t('admin.f.duration'),
        sortValue: (m) => m.duration_minutes,
        render: (m) => m.duration_minutes,
      },
      {
        key: 'actions',
        header: '',
        render: (m) => (
          <div className="admin-table__actions">
            <IconButton
              icon="edit"
              label={t('common.edit')}
              onClick={() => {
                setError(null);
                open(m);
              }}
            />
            <IconButton
              icon="trash"
              label={t('common.delete')}
              variant="danger"
              onClick={() => {
                if (window.confirm(t('admin.confirmDelete'))) {
                  setError(null);
                  remove.mutate(m.id, { onError: fail });
                }
              }}
            />
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `fail`/`remove` ổn định theo ngữ cảnh
    [t, tGenre, locale, open],
  );

  if (movies.isPending) return <Spinner />;
  if (movies.error || !movies.data) {
    return <ErrorState message={tError('unknown')} onRetry={() => void movies.refetch()} />;
  }

  const editing = editor.editing;

  return (
    <DataTable
      label={t('admin.nav.movies')}
      rows={movies.data}
      columns={columns}
      rowKey={(m) => m.id}
      searchText={(m) => `${m.title} ${m.genres.join(' ')} ${m.genres.map(tGenre).join(' ')}`}
      searchPlaceholder={t('admin.movies.search')}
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
            <MovieForm
              key={editing === 'new' ? 'new' : editing.id}
              initial={editing === 'new' ? null : editing}
              busy={save.isPending}
              error={error}
              onCancel={close}
              onSubmit={(input, image) => {
                setError(null);
                save.mutate(
                  { id: editing === 'new' ? null : editing.id, input, image },
                  {
                    onSuccess: close,
                    onError: (e) => {
                      if (e instanceof PartialSaveError) {
                        open(e.item as Movie); // phim đã lưu, chỉ ảnh lỗi: sửa tiếp để khỏi tạo trùng
                        fail(e.cause);
                      } else fail(e);
                    },
                  },
                );
              }}
            />
          </div>
        ) : null
      }
    />
  );
}
