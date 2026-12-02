import { useState, type FormEvent } from 'react';

import { Button, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/http';
import { validateNewPassword } from '@/lib/validation';

import { profileApi } from '../api';
import './Profile.css';

/** PRF-003: đổi mật khẩu (mật khẩu hiện tại + mới + nhập lại). */
export function PasswordForm() {
  const { t, tError } = useI18n();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setDone(false);
    const invalid = validateNewPassword(next);
    if (invalid) return setError(t(invalid));
    if (next !== confirm) return setError(t('profile.password.mismatch'));
    setBusy(true);
    setError(null);
    try {
      await profileApi.changePassword({ current_password: current, new_password: next });
      setCurrent('');
      setNext('');
      setConfirm('');
      setDone(true);
    } catch (e) {
      setError(tError(e instanceof ApiError ? e.code : 'unknown'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="pform" onSubmit={submit} noValidate>
      <h2>{t('profile.password.title')}</h2>
      <Field
        label={t('profile.password.current')}
        type="password"
        autoComplete="current-password"
        required
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
      />
      <Field
        label={t('profile.password.new')}
        hint={t('auth.passwordHint')}
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={20}
        value={next}
        onChange={(e) => setNext(e.target.value)}
      />
      <Field
        label={t('profile.password.confirm')}
        type="password"
        autoComplete="new-password"
        required
        maxLength={20}
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
      />
      {error ? (
        <p className="pform__error" role="alert">
          {error}
        </p>
      ) : null}
      {done ? (
        <p className="pform__ok" role="status">
          {t('profile.password.changed')}
        </p>
      ) : null}
      <Button type="submit" disabled={busy || !current || next.length < 8 || !confirm}>
        {busy ? t('auth.submitting') : t('profile.password.submit')}
      </Button>
    </form>
  );
}
