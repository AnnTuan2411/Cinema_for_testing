import { EmptyState, ErrorState, Reveal, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/http';

import type { Movie } from '../types';
import { MovieCard } from './MovieCard';
import './MovieGrid.css';

interface MovieGridProps {
  movies: Movie[] | undefined;
  loading: boolean;
  error: unknown;
  onRetry: () => void;
}

/** Bao đủ trạng thái tải / lỗi / rỗng (UI-008). */
export function MovieGrid({ movies, loading, error, onRetry }: MovieGridProps) {
  const { t, tError } = useI18n();
  if (loading) return <Spinner />;
  if (error) {
    return (
      <ErrorState
        message={tError(error instanceof ApiError ? error.code : 'unknown')}
        onRetry={onRetry}
      />
    );
  }
  if (!movies || movies.length === 0) return <EmptyState>{t('movies.empty')}</EmptyState>;
  return (
    <Reveal stagger="[data-reveal-item]" key={movies.map((m) => m.id).join(',')}>
      <div className="movie-grid">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </Reveal>
  );
}
