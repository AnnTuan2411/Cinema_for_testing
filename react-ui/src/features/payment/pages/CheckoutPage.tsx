import { useState } from 'react';
import { useParams } from 'react-router-dom';

import { Button, ErrorState, LinkButton, Spinner } from '@/components/ui';
import { Countdown, TicketCard, useBooking } from '@/features/booking';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/http';

import { GuestDetailsDialog } from '../components/GuestDetailsDialog';
import { PaymentMethodPicker } from '../components/PaymentMethodPicker';
import { usePay } from '../hooks';
import type { GuestDetailsInput, Payment, PaymentMethod } from '../types';
import './CheckoutPage.css';

export default function CheckoutPage() {
  const { t, tError } = useI18n();
  const bookingId = Number(useParams().bookingId);
  const booking = useBooking(bookingId);
  const pay = usePay();
  const [method, setMethod] = useState<PaymentMethod>('ewallet');
  const [receipt, setReceipt] = useState<Payment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guestOpen, setGuestOpen] = useState(false);

  if (booking.isPending) {
    return (
      <div className="container page">
        <Spinner />
      </div>
    );
  }
  if (booking.error || !booking.data) {
    return (
      <div className="container page">
        <ErrorState
          message={tError(booking.error instanceof ApiError ? booking.error.code : 'unknown')}
          onRetry={() => void booking.refetch()}
        />
      </div>
    );
  }

  const data = booking.data;

  async function submit(guest?: GuestDetailsInput) {
    setError(null);
    try {
      setReceipt(await pay.mutateAsync({ booking_id: bookingId, method, ...guest }));
      setGuestOpen(false);
    } catch (e) {
      setError(tError(e instanceof ApiError ? e.code : 'unknown'));
      void booking.refetch();
    }
  }

  // PAY-003: sau khi thanh toán (hoặc mở lại đơn đã thanh toán) hiển thị vé điện tử.
  if (data.status === 'paid') {
    return (
      <div className="container page checkout">
        <p className="eyebrow">{t('payment.title')}</p>
        <h1 className="page-title">{t('payment.success.title')}</h1>
        <p className="checkout__lead">{t('payment.success.body')}</p>
        <TicketCard booking={data} />
        {receipt ? (
          <p className="checkout__ref">
            {t('payment.reference')}: <strong>{receipt.reference}</strong>
          </p>
        ) : null}
        {data.is_guest ? (
          <>
            <p className="checkout__sim">{t('payment.guest.saveNote')}</p>
            <LinkButton to="/lookup" variant="ghost">
              {t('payment.guest.lookupLink')}
            </LinkButton>
          </>
        ) : (
          <LinkButton to="/tickets" variant="ghost">
            {t('payment.viewTickets')}
          </LinkButton>
        )}
      </div>
    );
  }

  // PAY-004: đơn không còn thanh toán được.
  if (data.status !== 'pending') {
    return (
      <div className="container page checkout">
        <h1 className="page-title">{t('payment.title')}</h1>
        <TicketCard booking={data} />
        <p className="checkout__error" role="alert">
          {data.status === 'expired'
            ? t('booking.holdExpired')
            : t(`booking.status.${data.status}`)}
        </p>
        <LinkButton to={`/movies/${data.showtime.movie_id}`} variant="ghost">
          {t('movies.book')}
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="container page checkout">
      <h1 className="page-title">{t('payment.title')}</h1>
      <div className="checkout__layout">
        <div className="checkout__form">
          <Countdown expiresAt={data.expires_at} onExpire={() => void booking.refetch()} />
          <p className="checkout__sim">{t('payment.simulated')}</p>
          <PaymentMethodPicker value={method} onChange={setMethod} />
          {error && !guestOpen ? (
            <p className="checkout__error" role="alert">
              {error}
            </p>
          ) : null}
          <Button
            onClick={() => (data.is_guest ? setGuestOpen(true) : void submit())}
            disabled={pay.isPending}
          >
            {pay.isPending ? t('payment.paying') : t('payment.pay')}
          </Button>
        </div>
        <TicketCard booking={data} />
      </div>

      <GuestDetailsDialog
        open={guestOpen}
        busy={pay.isPending}
        error={error}
        onClose={() => setGuestOpen(false)}
        onSubmit={(details) => void submit(details)}
      />
    </div>
  );
}
