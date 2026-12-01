import { useState, type FormEvent } from 'react';

import { Button, Field } from '@/components/ui';
import { TicketCard } from '@/features/booking';
import { useI18n } from '@/i18n';
import { formatDateTime } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { useCheckIn, useVerifyTickets } from '../hooks';
import type { AdminBooking } from '../types';
import '../components/Admin.css';

/** GST-008/009: nhân viên rạp kiểm tra vé (mã vé hoặc email + PIN) rồi xác nhận vào rạp. */
export default function AdminCheckInPage() {
  const { t, tError, locale } = useI18n();
  const verify = useVerifyTickets();
  const checkIn = useCheckIn();
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [results, setResults] = useState<AdminBooking[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fail = (e: unknown) => setError(tError(e instanceof ApiError ? e.code : 'unknown'));

  function search(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setResults([]);
    verify.mutate(
      {
        ticket_code: code.trim() || undefined,
        email: code.trim() ? undefined : email.trim() || undefined,
        pin: pin || undefined,
      },
      { onSuccess: setResults, onError: fail },
    );
  }

  function confirm(id: number) {
    setError(null);
    checkIn.mutate(id, {
      onSuccess: (updated) => setResults((list) => list.map((b) => (b.id === id ? updated : b))),
      onError: fail,
    });
  }

  return (
    <div className="admin-checkin">
      <h2 className="admin-checkin__title">{t('admin.checkin.title')}</h2>
      <p className="admin-note">{t('admin.checkin.hint')}</p>
      <form className="admin-form" onSubmit={search} noValidate>
        <div className="admin-form__grid">
          <Field
            label={t('admin.checkin.ticketCode')}
            autoComplete="off"
            maxLength={12}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
          <Field
            label={t('admin.checkin.email')}
            type="email"
            autoComplete="off"
            disabled={code.trim() !== ''}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            label={t('admin.checkin.pin')}
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          />
        </div>
        {error ? (
          <p className="admin-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="admin-form__actions">
          <Button type="submit" disabled={verify.isPending || (!code.trim() && !email.trim())}>
            {t('admin.checkin.search')}
          </Button>
        </div>
      </form>

      <div className="admin-checkin__results">
        {results.map((booking) => (
          <TicketCard
            key={booking.id}
            booking={booking}
            actions={
              booking.checked_in_at ? (
                <span className="admin-note">
                  {t('admin.checkin.done', { time: formatDateTime(booking.checked_in_at, locale) })}
                </span>
              ) : (
                <Button size="sm" disabled={checkIn.isPending} onClick={() => confirm(booking.id)}>
                  {t('admin.checkin.confirm')}
                </Button>
              )
            }
          />
        ))}
      </div>
    </div>
  );
}
