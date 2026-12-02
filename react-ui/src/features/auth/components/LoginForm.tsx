import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { Button, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/http';
import { validateEmailLength, validateNewPassword } from '@/lib/validation';

import { useAuth } from '../useAuth';
import './AuthForm.css';

export function LoginForm() {
  const { t, tError } = useI18n();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const invalid = validateEmailLength(email) ?? validateNewPassword(password);
    if (invalid) return setError(t(invalid));
    setBusy(true);
    setError(null);
    try {
      await login({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (e) {
      setError(tError(e instanceof ApiError ? e.code : 'unknown'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth">
      <div className="auth__card">
        <h1 className="auth__title">{t('auth.login.title')}</h1>
        <form className="auth__form" onSubmit={onSubmit} noValidate>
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
            type="password"
            autoComplete="current-password"
            required
            maxLength={20}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error ? (
            <p className="auth__error" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={busy || !email || !password}>
            {busy ? t('auth.submitting') : t('auth.login.submit')}
          </Button>
        </form>
        <p className="auth__switch">
          {t('auth.login.switch')} <Link to="/register">{t('nav.register')}</Link>
        </p>
      </div>
    </section>
  );
}
