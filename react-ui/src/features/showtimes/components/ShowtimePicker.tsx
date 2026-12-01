import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { EmptyState, ErrorState, Spinner } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { useI18n } from '@/i18n';
import { formatDayTab, formatTime, formatVnd, vnDateKey } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { useMovieShowtimes } from '../hooks';
import type { Showtime } from '../types';
import { GuestChoiceDialog } from './GuestChoiceDialog';
import './ShowtimePicker.css';

/** SHW-001/003: chọn ngày, nhóm suất theo rạp. */
export function ShowtimePicker({ movieId }: { movieId: number }) {
  const { t, tError, locale } = useI18n();
  const { data, isPending, error, refetch } = useMovieShowtimes(movieId);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [picked, setPicked] = useState<string | null>(null);
  const [choosing, setChoosing] = useState<Showtime | null>(null);

  const byDay = useMemo(() => {
    const map = new Map<string, Showtime[]>();
    for (const showtime of data ?? []) {
      const key = vnDateKey(showtime.starts_at);
      map.set(key, [...(map.get(key) ?? []), showtime]);
    }
    return map;
  }, [data]);

  if (isPending) return <Spinner />;
  if (error) {
    return (
      <ErrorState
        message={tError(error instanceof ApiError ? error.code : 'unknown')}
        onRetry={() => void refetch()}
      />
    );
  }

  const days = [...byDay.keys()].sort();
  if (days.length === 0) return <EmptyState>{t('movies.noShowtimes')}</EmptyState>;

  const activeDay = picked && byDay.has(picked) ? picked : days[0]!;
  const forDay = byDay.get(activeDay) ?? [];
  const byCinema = new Map<string, Showtime[]>();
  for (const showtime of forDay) {
    byCinema.set(showtime.cinema_name, [...(byCinema.get(showtime.cinema_name) ?? []), showtime]);
  }

  return (
    <div className="showtime-picker">
      <div className="showtime-picker__days" role="tablist" aria-label={t('showtimes.pickDay')}>
        {days.map((day) => {
          const label = formatDayTab(day, locale);
          const active = day === activeDay;
          return (
            <button
              key={day}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? 'is-active' : undefined}
              onClick={() => setPicked(day)}
            >
              <span>{label.weekday}</span>
              <strong>{label.day}</strong>
            </button>
          );
        })}
      </div>

      {[...byCinema.entries()].map(([cinema, items]) => (
        <div key={cinema} className="showtime-picker__cinema">
          <h3>{cinema}</h3>
          <ul>
            {items.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  className="showtime-picker__slot"
                  onClick={() => (user ? navigate(`/booking/${s.id}`) : setChoosing(s))}
                >
                  <strong>{formatTime(s.starts_at, locale)}</strong>
                  <span>{s.room_name}</span>
                  <span>{t('showtimes.from', { price: formatVnd(s.price_vnd, locale) })}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <GuestChoiceDialog showtime={choosing} onClose={() => setChoosing(null)} />
    </div>
  );
}
