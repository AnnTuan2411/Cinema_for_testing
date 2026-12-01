import { useId, useState, type FormEvent } from 'react';

import { Button, DatePicker, Field, FieldShell, Select } from '@/components/ui';
import type { Movie } from '@/features/movies';
import type { Cinema, Showtime, ShowtimeInput } from '@/features/showtimes';
import { useI18n } from '@/i18n';
import { fromVnLocalInput, toVnLocalInput } from '@/lib/format';

import './Admin.css';

interface ShowtimeFormProps {
  initial: Showtime | null;
  movies: Movie[];
  cinemas: Cinema[];
  busy: boolean;
  error: string | null;
  onSubmit: (input: ShowtimeInput) => void;
  onCancel: () => void;
}

export function ShowtimeForm({
  initial,
  movies,
  cinemas,
  busy,
  error,
  onSubmit,
  onCancel,
}: ShowtimeFormProps) {
  const { t } = useI18n();
  const movieId = useId();
  const roomId = useId();
  const dateId = useId();
  const rooms = cinemas.flatMap((c) =>
    c.rooms.map((r) => ({ id: r.id, label: `${c.name} – ${r.name}` })),
  );

  const [movie, setMovie] = useState(String(initial?.movie_id ?? movies[0]?.id ?? ''));
  const [room, setRoom] = useState(String(initial?.room_id ?? rooms[0]?.id ?? ''));
  const [startsAt, setStartsAt] = useState(initial ? toVnLocalInput(initial.starts_at) : '');
  const [price, setPrice] = useState(String(initial?.price_vnd ?? 75000));
  const [datePart = '', timePart = '19:30'] = startsAt.split('T');

  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit({
      movie_id: Number(movie),
      room_id: Number(room),
      starts_at: fromVnLocalInput(`${datePart}T${timePart}`),
      price_vnd: Number(price),
    });
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <div className="admin-form__grid">
        <FieldShell label={t('admin.f.movie')} htmlFor={movieId}>
          <Select
            id={movieId}
            value={movie}
            onValueChange={setMovie}
            options={movies.map((m) => ({ value: String(m.id), label: m.title }))}
          />
        </FieldShell>
        <FieldShell label={t('admin.f.room')} htmlFor={roomId}>
          <Select
            id={roomId}
            value={room}
            onValueChange={setRoom}
            options={rooms.map((r) => ({ value: String(r.id), label: r.label }))}
          />
        </FieldShell>
        <FieldShell label={t('admin.f.startsAt')} htmlFor={dateId}>
          <div className="admin-form__datetime">
            <DatePicker
              id={dateId}
              value={datePart}
              onChange={(d) => setStartsAt(`${d}T${timePart}`)}
            />
            <input
              type="time"
              aria-label={t('admin.f.time')}
              required
              value={timePart}
              onChange={(e) => setStartsAt(`${datePart}T${e.target.value}`)}
            />
          </div>
        </FieldShell>
        <Field
          label={t('admin.f.price')}
          type="number"
          min={30000}
          max={500000}
          step={1000}
          required
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </div>
      {error ? (
        <p className="admin-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="admin-form__actions">
        <Button type="submit" disabled={busy || !datePart || !timePart}>
          {t('common.save')}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  );
}
