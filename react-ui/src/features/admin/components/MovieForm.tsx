import { useId, useState, type FormEvent } from 'react';

import { Button, DatePicker, Field, FieldShell, ImageField, Select } from '@/components/ui';
import {
  AGE_RATINGS,
  GENRES,
  posterUrl,
  type AgeRating,
  type Movie,
  type MovieInput,
} from '@/features/movies';
import { useI18n } from '@/i18n';
import { validateContent } from '@/lib/validation';

import type { ImageChange } from '../types';
import './Admin.css';

interface MovieFormProps {
  initial: Movie | null;
  busy: boolean;
  error: string | null;
  onSubmit: (input: MovieInput, image: ImageChange) => void;
  onCancel: () => void;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function MovieForm({ initial, busy, error, onSubmit, onCancel }: MovieFormProps) {
  const { t, tGenre } = useI18n();
  const synopsisId = useId();
  const ageId = useId();
  const releaseId = useId();

  const [title, setTitle] = useState(initial?.title ?? '');
  const [synopsis, setSynopsis] = useState(initial?.synopsis ?? '');
  const [genres, setGenres] = useState<string[]>(initial?.genres ?? ['drama']);
  const [duration, setDuration] = useState(String(initial?.duration_minutes ?? 100));
  const [age, setAge] = useState<AgeRating>(initial?.age_rating ?? 'T13');
  const [release, setRelease] = useState(initial?.release_date ?? today());
  const [hue, setHue] = useState(String(initial?.poster_hue ?? 20));
  const [score, setScore] = useState(String(initial?.score ?? 7));
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  function toggleGenre(genre: string) {
    setGenres((current) =>
      current.includes(genre)
        ? current.filter((g) => g !== genre)
        : current.length < 4
          ? [...current, genre]
          : current,
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const invalid = validateContent(synopsis);
    setLocalError(invalid ? t(invalid) : null);
    if (invalid) return;
    onSubmit(
      {
        title: title.trim(),
        synopsis: synopsis.trim(),
        genres,
        duration_minutes: Number(duration),
        age_rating: age,
        release_date: release,
        poster_hue: Number(hue),
        score: Number(score),
      },
      { file: imageFile, remove: imageRemoved },
    );
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <ImageField
        label={t('admin.image.poster')}
        hint={t('admin.image.posterHint')}
        aspect="poster"
        currentUrl={initial ? posterUrl(initial) : undefined}
        file={imageFile}
        removed={imageRemoved}
        onPick={(file) => {
          setImageFile(file);
          setImageRemoved(false);
        }}
        onRemove={() => {
          setImageFile(null);
          setImageRemoved(true);
        }}
      />
      <Field
        label={t('admin.f.title')}
        required
        maxLength={200}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <FieldShell label={t('admin.f.synopsis')} htmlFor={synopsisId}>
        <textarea
          id={synopsisId}
          required
          maxLength={200}
          value={synopsis}
          onChange={(e) => setSynopsis(e.target.value)}
        />
      </FieldShell>
      <p className="admin-note">{t('admin.notice.plainText')}</p>
      <fieldset className="admin-form__genres">
        <legend>{t('admin.f.genres')}</legend>
        {GENRES.map((g) => (
          <label key={g}>
            <input type="checkbox" checked={genres.includes(g)} onChange={() => toggleGenre(g)} />
            {tGenre(g)}
          </label>
        ))}
      </fieldset>
      <div className="admin-form__grid">
        <Field
          label={t('admin.f.duration')}
          type="number"
          min={30}
          max={300}
          required
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
        <FieldShell label={t('admin.f.age')} htmlFor={ageId}>
          <Select
            id={ageId}
            value={age}
            onValueChange={(v) => setAge(v as AgeRating)}
            options={AGE_RATINGS.map((a) => ({ value: a, label: a }))}
          />
        </FieldShell>
        <FieldShell label={t('admin.f.release')} htmlFor={releaseId}>
          <DatePicker id={releaseId} value={release} onChange={setRelease} />
        </FieldShell>
        <Field
          label={t('admin.f.hue')}
          type="number"
          min={0}
          max={359}
          required
          value={hue}
          onChange={(e) => setHue(e.target.value)}
        />
        <Field
          label={t('admin.f.score')}
          type="number"
          min={0}
          max={10}
          step={0.1}
          required
          value={score}
          onChange={(e) => setScore(e.target.value)}
        />
      </div>
      {(localError ?? error) ? (
        <p className="admin-error" role="alert">
          {localError ?? error}
        </p>
      ) : null}
      <div className="admin-form__actions">
        <Button type="submit" disabled={busy || genres.length === 0}>
          {t('common.save')}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  );
}
