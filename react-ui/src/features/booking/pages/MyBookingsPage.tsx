import { Link } from 'react-router-dom';

import { Button, EmptyState, ErrorState, LinkButton, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/http';

import { TicketCard } from '../components/TicketCard';
import { useCancelBooking, useMyBookings } from '../hooks';
import './MyBookingsPage.css';

export default function MyBookingsPage() {
  const { t, tError } = useI18n();
  const { data, isPending, error, refetch } = useMyBookings();
  const cancel = useCancelBooking();

  return (
    <div className="container page">
      <h1 className="page-title">{t('booking.mine.title')}</h1>
      {isPending ? <Spinner /> : null}
      {error ? (
        <ErrorState
          message={tError(error instanceof ApiError ? error.code : 'unknown')}
          onRetry={() => void refetch()}
        />
      ) : null}
      {data && data.length === 0 ? (
        <EmptyState>
          <p>{t('booking.mine.empty')}</p>
          <LinkButton to="/movies" variant="ghost">
            {t('nav.movies')}
          </LinkButton>
        </EmptyState>
      ) : null}
      <div className="my-bookings">
        {data?.map((booking) => (
          <TicketCard
            key={booking.id}
            booking={booking}
            actions={
              booking.status === 'pending' ? (
                <>
                  <LinkButton to={`/checkout/${booking.id}`} size="sm">
                    {t('booking.payNow')}
                  </LinkButton>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={cancel.isPending}
                    onClick={() => cancel.mutate(booking.id)}
                  >
                    {t('booking.cancel')}
                  </Button>
                </>
              ) : (
                <Link className="my-bookings__movie" to={`/movies/${booking.showtime.movie_id}`}>
                  {booking.showtime.movie_title}
                </Link>
              )
            }
          />
        ))}
      </div>
    </div>
  );
}
