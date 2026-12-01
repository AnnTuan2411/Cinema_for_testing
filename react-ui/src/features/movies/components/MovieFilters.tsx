import { useId } from 'react';

import { Select } from '@/components/ui';
import { useI18n } from '@/i18n';

import { GENRES, type MovieFilters as Filters, type MovieStatus } from '../types';
import './MovieFilters.css';

interface MovieFiltersProps {
  value: Filters;
  onChange: (next: Filters) => void;
}

/** Chỉ hai tab: Đang chiếu và Sắp chiếu (không có "Tất cả"); luôn có đúng một tab được chọn. */
const STATUSES: MovieStatus[] = ['now_showing', 'coming_soon'];

export function MovieFilters({ value, onChange }: MovieFiltersProps) {
  const { t, tGenre } = useI18n();
  const searchId = useId();
  const genreId = useId();

  return (
    <div className="movie-filters">
      <div className="movie-filters__field movie-filters__field--grow">
        <label htmlFor={searchId}>{t('movies.search')}</label>
        <input
          id={searchId}
          type="search"
          maxLength={100}
          placeholder={t('movies.searchPlaceholder')}
          value={value.q ?? ''}
          onChange={(e) => onChange({ ...value, q: e.target.value })}
        />
      </div>
      <div className="movie-filters__field">
        <label htmlFor={genreId}>{t('movies.genre')}</label>
        <Select
          id={genreId}
          value={value.genre ?? ''}
          onValueChange={(genre) => onChange({ ...value, genre: genre || undefined })}
          options={[
            { value: '', label: t('movies.allGenres') },
            ...GENRES.map((g) => ({ value: g, label: tGenre(g) })),
          ]}
        />
      </div>
      <div className="movie-filters__field" role="group" aria-label={t('movies.statusLabel')}>
        <span className="movie-filters__label">{t('movies.statusLabel')}</span>
        <div className="movie-filters__segments">
          {STATUSES.map((s) => {
            const active = (value.status ?? 'now_showing') === s;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={active}
                className={active ? 'is-active' : undefined}
                onClick={() => onChange({ ...value, status: s })}
              >
                {t(`movies.status.${s}`)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
