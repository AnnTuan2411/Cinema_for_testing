import type { ReactNode } from 'react';

import { useI18n } from '@/i18n';
import { formatDateTime, formatVnd } from '@/lib/format';

import type { Booking } from '../types';
import './TicketCard.css';

/** Vé điện tử. Mọi trường chỉ render dạng text. */
export function TicketCard({ booking, actions }: { booking: Booking; actions?: ReactNode }) {
  const { t, locale } = useI18n();
  const { showtime } = booking;
  return (
    <article className={`ticket ticket--${booking.status}`}>
      <div className="ticket__main">
        <p className="ticket__status">
          {booking.checked_in_at
            ? t('booking.status.checkedIn')
            : t(`booking.status.${booking.status}`)}
        </p>
        <h3 className="ticket__movie">{showtime.movie_title}</h3>
        <dl className="ticket__facts">
          <div>
            <dt>{t('booking.cinema')}</dt>
            <dd>{showtime.cinema_name}</dd>
          </div>
          <div>
            <dt>{t('booking.room')}</dt>
            <dd>{showtime.room_name}</dd>
          </div>
          <div>
            <dt>{t('booking.time')}</dt>
            <dd>{formatDateTime(showtime.starts_at, locale)}</dd>
          </div>
          <div>
            <dt>{t('booking.seats')}</dt>
            <dd>{booking.seat_codes.join(', ')}</dd>
          </div>
          {booking.items.length > 0 ? (
            <div className="ticket__items">
              <dt>{t('booking.concessions')}</dt>
              <dd>
                <ul>
                  {booking.items.map((item, index) => (
                    <li key={`${item.combo_id ?? 'x'}-${index}`}>
                      {item.quantity} × {item.name}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
          {booking.discount_vnd > 0 ? (
            <div>
              <dt>{t('booking.discount', { n: booking.discount_percent })}</dt>
              <dd>−{formatVnd(booking.discount_vnd, locale)}</dd>
            </div>
          ) : null}
          <div>
            <dt>{t('booking.total')}</dt>
            <dd>{formatVnd(booking.total_vnd, locale)}</dd>
          </div>
        </dl>
        {actions ? <div className="ticket__actions">{actions}</div> : null}
      </div>
      <div className="ticket__stub">
        <span>{t('booking.ticketCode')}</span>
        <strong>{booking.ticket_code}</strong>
      </div>
    </article>
  );
}
