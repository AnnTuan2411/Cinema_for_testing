import { useState, type FormEvent } from 'react';

import { Button, Dialog, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import { validateEmailLength } from '@/lib/validation';

import type { GuestDetailsInput } from '../types';

interface GuestDetailsDialogProps {
  open: boolean;
  busy: boolean;
  /** Lỗi từ máy chủ (đã dịch). */
  error: string | null;
  onSubmit: (details: GuestDetailsInput) => void;
  onClose: () => void;
}

const PIN_PATTERN = /^\d{6}$/;
const digitsOnly = (value: string) => value.replace(/\D/g, '').slice(0, 6);

/** GST-004: khách nhập email + PIN 6 số (nhập lại để xác nhận) trước khi thanh toán. */
export function GuestDetailsDialog({
  open,
  busy,
  error,
  onSubmit,
  onClose,
}: GuestDetailsDialogProps) {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const invalid = validateEmailLength(email);
    if (invalid) return setLocalError(t(invalid));
    if (!PIN_PATTERN.test(pin)) return setLocalError(t('payment.guest.pinFormat'));
    if (pin !== confirm) return setLocalError(t('payment.guest.pinMismatch'));
    setLocalError(null);
    onSubmit({ email: email.trim(), pin });
  }

  const shownError = localError ?? error;

  return (
    <Dialog open={open} onClose={onClose} title={t('payment.guest.title')}>
      <p className="dialog__body">{t('payment.guest.body')}</p>
      <form className="dialog__form" onSubmit={submit} noValidate>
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
          autoComplete="new-password"
          required
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(digitsOnly(e.target.value))}
        />
        <Field
          label={t('payment.guest.pinConfirm')}
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          required
          maxLength={6}
          value={confirm}
          onChange={(e) => setConfirm(digitsOnly(e.target.value))}
        />
        {shownError ? (
          <p className="dialog__error" role="alert">
            {shownError}
          </p>
        ) : null}
        <Button type="submit" disabled={busy || !email || pin.length !== 6 || confirm.length !== 6}>
          {busy ? t('payment.paying') : t('payment.guest.submit')}
        </Button>
      </form>
    </Dialog>
  );
}
