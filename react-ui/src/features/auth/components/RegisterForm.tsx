import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/http';
import {
  normalizeName,
  validateEmailLength,
  validateFullName,
  validateNewPassword,
} from '@/lib/validation';

import { useAuth } from '../useAuth';
import './AuthForm.css';

export function RegisterForm() {
  const { t, tError } = useI18n();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const invalid =
      validateFullName(fullName) ?? validateEmailLength(email) ?? validateNewPassword(password);
    if (invalid) return setError(t(invalid));
    setBusy(true);
    setError(null);
    try {
      await register({ full_name: normalizeName(fullName), email: email.trim(), password });
      navigate('/', { replace: true });
    } catch (e) {
      setError(tError(e instanceof ApiError ? e.code : 'unknown'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth">
      <div className="auth__card">
        <h1 className="auth__title">{t('auth.register.title')}</h1>
        <form className="auth__form" onSubmit={onSubmit} noValidate>
          <Field
            label={t('auth.fullName')}
            hint={t('auth.fullNameHint')}
            autoComplete="name"
            required
            maxLength={20}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Field
            label={t('auth.email')}
            type="email"
            autoComplete="email"
            required
            maxLength={20}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            label={t('auth.password')}
            hint={t('auth.passwordHint')}
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={20}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error ? (
            <p className="auth__error" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={busy || !email || !password || !fullName}>
            {busy ? t('auth.submitting') : t('auth.register.submit')}
          </Button>
        </form>
        <p className="auth__switch">
          {t('auth.register.switch')} <Link to="/login">{t('nav.login')}</Link>
        </p>
      </div>
    </section>
  );
}
