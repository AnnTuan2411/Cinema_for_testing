import { useState, type FormEvent } from 'react';

import { Button, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/http';
import { validateEmailLength } from '@/lib/validation';

import { TicketCard } from '../components/TicketCard';
import { useLookupTicket } from '../hooks';
import './LookupTicketPage.css';

/** GST-006: khách tra cứu vé bằng mã vé + email + PIN. */
export default function LookupTicketPage() {
  const { t, tError } = useI18n();
  const lookup = useLookupTicket();
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const invalid = validateEmailLength(email);
    setLocalError(invalid ? t(invalid) : null);
    if (invalid) return;
    lookup.mutate({ ticket_code: code.trim(), email: email.trim(), pin });
  }

  const error =
    localError ??
    (lookup.error
      ? tError(lookup.error instanceof ApiError ? lookup.error.code : 'unknown')
      : null);

  return (
    <div className="container page lookup">
      <h1 className="page-title">{t('lookup.title')}</h1>
      <p className="lookup__body">{t('lookup.body')}</p>
      <form className="lookup__form" onSubmit={submit} noValidate>
        <Field
          label={t('lookup.ticketCode')}
          autoComplete="off"
          required
          maxLength={12}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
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
          label={t('payment.guest.pin')}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          required
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        />
        {error ? (
          <p className="lookup__error" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={lookup.isPending || !code || !email || pin.length !== 6}>
          {lookup.isPending ? t('lookup.searching') : t('lookup.submit')}
        </Button>
      </form>
      {lookup.data ? <TicketCard booking={lookup.data} /> : null}
    </div>
  );
}
