import { useParams } from 'react-router-dom';

import { ErrorState, Poster, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { ShowtimePicker } from '@/features/showtimes';

import { useMovie } from '../hooks';
import { posterUrl } from '../types';
import './MovieDetailPage.css';

export default function MovieDetailPage() {
  const { t, tGenre, tError, locale } = useI18n();
  const id = Number(useParams().movieId);
  const { data: movie, isPending, error, refetch } = useMovie(id);

  if (isPending)
    return (
      <div className="container page">
        <Spinner />
      </div>
    );
  if (error || !movie) {
    const code = error instanceof ApiError ? error.code : 'movie_not_found';
    return (
      <div className="container page">
        <ErrorState message={tError(code)} onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div className="container page movie-detail">
      <div className="movie-detail__hero">
        <Poster
          title={movie.title}
          hue={movie.poster_hue}
          src={posterUrl(movie)}
          className="movie-detail__poster"
        />
        <div className="movie-detail__info">
          <p className="eyebrow">{movie.genres.map(tGenre).join(' · ')}</p>
          <h1 className="movie-detail__title">{movie.title}</h1>
          <ul className="movie-detail__facts">
            <li>{t('movies.age', { rating: movie.age_rating })}</li>
            <li>{t('common.minutes', { n: movie.duration_minutes })}</li>
            <li>{t('movies.release', { date: formatDate(movie.release_date, locale) })}</li>
            {movie.status === 'now_showing' ? (
              <li>{t('movies.score', { n: movie.score.toFixed(1) })}</li>
            ) : null}
          </ul>
          <h2 className="movie-detail__h2">{t('movies.synopsis')}</h2>
          {/* SEC-XSS-001: nội dung do admin nhập, luôn render dạng text. */}
          <p className="movie-detail__synopsis">{movie.synopsis}</p>
        </div>
      </div>

      <section className="movie-detail__showtimes" aria-labelledby="showtimes-heading">
        <h2 id="showtimes-heading" className="movie-detail__h2">
          {t('movies.showtimes')}
        </h2>
        {movie.status === 'coming_soon' ? (
          <p className="movie-detail__note">{t('movies.comingSoonNote')}</p>
        ) : (
          <ShowtimePicker movieId={movie.id} />
        )}
      </section>
    </div>
  );
}
