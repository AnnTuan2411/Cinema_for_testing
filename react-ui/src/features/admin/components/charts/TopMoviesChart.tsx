import { useI18n } from '@/i18n';
import { formatVnd } from '@/lib/format';

import type { MoviePoint } from '../../types';
import './Charts.css';

/**
 * Phim bán chạy: thanh ngang ≤ 24px, đầu thanh bo 4px, giá trị in ngay đầu thanh.
 * Tên phim là dữ liệu người dùng nên chỉ render dạng text.
 */
export function TopMoviesChart({ movies }: { movies: MoviePoint[] }) {
  const { t, locale } = useI18n();
  const max = Math.max(...movies.map((m) => m.tickets), 1);

  return (
    <ol className="topmovies" aria-label={t('admin.chart.topMovies')}>
      {movies.map((movie) => (
        <li
          key={movie.movie_id}
          className="topmovies__row"
          tabIndex={0}
          title={`${movie.title} — ${t('admin.chart.ticketsCount', { n: movie.tickets })} · ${formatVnd(movie.revenue_vnd, locale)}`}
        >
          <span className="topmovies__name">{movie.title}</span>
          <span className="topmovies__value">{movie.tickets}</span>
          <span className="topmovies__track" aria-hidden="true">
            <span className="topmovies__bar" style={{ width: `${(movie.tickets / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ol>
  );
}
