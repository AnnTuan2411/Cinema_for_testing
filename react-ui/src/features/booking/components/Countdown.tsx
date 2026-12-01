import { useEffect, useState } from 'react';

import { useI18n } from '@/i18n';

import './Countdown.css';

interface CountdownProps {
  expiresAt: string;
  onExpire?: () => void;
}

function secondsLeft(expiresAt: string): number {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 1000));
}

/** BKG-006: đếm ngược thời gian giữ ghế. */
export function Countdown({ expiresAt, onExpire }: CountdownProps) {
  const { t } = useI18n();
  const [left, setLeft] = useState(() => secondsLeft(expiresAt));

  useEffect(() => {
    setLeft(secondsLeft(expiresAt));
    const timer = window.setInterval(() => {
      const next = secondsLeft(expiresAt);
      setLeft(next);
      if (next === 0) {
        window.clearInterval(timer);
        onExpire?.();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt, onExpire]);

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <p className={`countdown${left <= 60 ? ' countdown--urgent' : ''}`} role="timer">
      <span>{t('booking.holdLeft')}</span>
      <strong>
        {mm}:{ss}
      </strong>
    </p>
  );
}
