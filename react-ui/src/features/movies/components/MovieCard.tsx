import { Link } from 'react-router-dom';

import { Poster } from '@/components/ui';
import { useI18n } from '@/i18n';

import { posterUrl, type Movie } from '../types';
import './MovieCard.css';

export function MovieCard({ movie }: { movie: Movie }) {
  const { t, tGenre } = useI18n();
  return (
    <Link to={`/movies/${movie.id}`} className="movie-card" data-reveal-item>
      <div className="movie-card__spot">
        <Poster title={movie.title} hue={movie.poster_hue} src={posterUrl(movie)} />
        <div className="movie-card__meta">
          <h3 className="movie-card__title" title={movie.title}>
            {movie.title}
          </h3>
          <p className="movie-card__line">
            <span className="movie-card__age">{movie.age_rating}</span>
            <span>{t('common.minutes', { n: movie.duration_minutes })}</span>
            {movie.status === 'now_showing' ? <span>★ {movie.score.toFixed(1)}</span> : null}
          </p>
          <p className="movie-card__genres" title={movie.genres.map(tGenre).join(' · ')}>
            {movie.genres.map(tGenre).join(' · ')}
          </p>
        </div>
      </div>
    </Link>
  );
}
