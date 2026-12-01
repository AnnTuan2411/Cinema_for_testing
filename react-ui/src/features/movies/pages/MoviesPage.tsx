import { useDeferredValue, useState } from 'react';

import { useI18n } from '@/i18n';

import { MovieFilters } from '../components/MovieFilters';
import { MovieGrid } from '../components/MovieGrid';
import { useMovies } from '../hooks';
import type { MovieFilters as Filters } from '../types';

export default function MoviesPage() {
  const { t } = useI18n();
  const [filters, setFilters] = useState<Filters>({ status: 'now_showing' }); // mặc định tab "Đang chiếu"
  const deferred = useDeferredValue(filters);
  const query = useMovies({ ...deferred, q: deferred.q?.trim() || undefined });

  return (
    <div className="container page">
      <h1 className="page-title">{t('movies.title')}</h1>
      <MovieFilters value={filters} onChange={setFilters} />
      <MovieGrid
        movies={query.data}
        loading={query.isPending}
        error={query.error}
        onRetry={() => void query.refetch()}
      />
    </div>
  );
}
