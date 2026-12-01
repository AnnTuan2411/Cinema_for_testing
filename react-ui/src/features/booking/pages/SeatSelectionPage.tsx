import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { Button, ErrorState, Spinner } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { ComboPicker, useCombos, type ComboQuantities } from '@/features/concessions';
import { useMembership } from '@/features/membership';
import { useSeatMap, useShowtime } from '@/features/showtimes';
import { useI18n } from '@/i18n';
import { formatDateTime, formatVnd } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { SeatLegend } from '../components/SeatLegend';
import { SeatMap } from '../components/SeatMap';
import { useCreateBooking } from '../hooks';
import { MAX_SEATS } from '../types';
import './SeatSelectionPage.css';

export default function SeatSelectionPage() {
  const { t, tError, locale } = useI18n();
  const showtimeId = Number(useParams().showtimeId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const showtime = useShowtime(showtimeId);
  const seatMap = useSeatMap(showtimeId);
  const createBooking = useCreateBooking();
  const membership = useMembership(user?.role === 'user');

  // BKG-008/CON-009: quản trị viên/nhân viên không đặt vé, không mua combo
  const isStaff = Boolean(user && user.role !== 'user');
  const combos = useCombos();
  const [quantities, setQuantities] = useState<ComboQuantities>({});
  const [picked, setPicked] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Chỉ giữ những ghế vẫn còn trống sau mỗi lần làm mới sơ đồ.
  const selected = useMemo(() => {
    const free = new Set(
      (seatMap.data?.seats ?? []).filter((s) => s.status === 'available').map((s) => s.code),
    );
    return new Set(picked.filter((code) => free.has(code)));
  }, [picked, seatMap.data]);

  if (showtime.isPending || seatMap.isPending) {
    return (
      <div className="container page">
        <Spinner />
      </div>
    );
  }
  if (showtime.error || seatMap.error || !showtime.data || !seatMap.data) {
    const err = showtime.error ?? seatMap.error;
    return (
      <div className="container page">
        <ErrorState
          message={tError(err instanceof ApiError ? err.code : 'unknown')}
          onRetry={() => {
            void showtime.refetch();
            void seatMap.refetch();
          }}
        />
      </div>
    );
  }

  const st = showtime.data;
  const map = seatMap.data;
  const seatByCode = new Map(map.seats.map((s) => [s.code, s]));
  const chosen = [...selected].sort((a, b) =>
    a[0] === b[0] ? Number(a.slice(1)) - Number(b.slice(1)) : a.localeCompare(b),
  );
  const subtotal = chosen.reduce((sum, code) => sum + (seatByCode.get(code)?.price_vnd ?? 0), 0);
  // Chỉ để xem trước: số tiền thật do máy chủ tính (cùng công thức: tạm tính × % // 100).
  const percent = membership.data?.registered ? membership.data.discount_percent : 0;
  const discount = Math.floor((subtotal * percent) / 100);
  // Giảm giá thành viên chỉ áp cho tiền vé, không áp cho combo (MEM-010).
  const comboLines = (combos.data ?? []).filter((c) => (quantities[c.id] ?? 0) > 0);
  const concessions = comboLines.reduce((sum, c) => sum + c.price_vnd * (quantities[c.id] ?? 0), 0);
  const total = subtotal - discount + concessions;

  function toggle(code: string) {
    setNotice(null);
    setPicked((current) =>
      current.includes(code) ? current.filter((c) => c !== code) : [...current, code],
    );
  }

  async function hold() {
    setNotice(null);
    try {
      const booking = await createBooking.mutateAsync({
        showtime_id: showtimeId,
        seat_codes: chosen,
        items: Object.entries(quantities).map(([id, quantity]) => ({
          combo_id: Number(id),
          quantity,
        })),
      });
      navigate(`/checkout/${booking.id}`);
    } catch (error) {
      const code = error instanceof ApiError ? error.code : 'unknown';
      if (code === 'seat_taken') {
        setPicked([]);
        setNotice(t('booking.refresh'));
        await queryClient.invalidateQueries({ queryKey: ['showtimes', 'seats', showtimeId] });
      } else {
        setNotice(tError(code));
      }
    }
  }

  return (
    <div className="container page booking">
      <div className="booking__head">
        <p className="eyebrow">{t('booking.title')}</p>
        <h1 className="booking__title">{st.movie_title}</h1>
        <p className="booking__sub">
          {st.cinema_name} · {st.room_name} · {formatDateTime(st.starts_at, locale)}
        </p>
      </div>

      <div className="booking__layout">
        <div className="booking__map">
          <SeatMap
            map={map}
            selected={selected}
            maxReached={selected.size >= MAX_SEATS}
            onToggle={toggle}
          />
          <SeatLegend />
          {isStaff ? null : (
            <section className="booking__combos" aria-labelledby="combos-heading">
              <h2 id="combos-heading">{t('concessions.addTitle')}</h2>
              <p className="booking__hint">{t('concessions.addHint')}</p>
              <ComboPicker quantities={quantities} onChange={setQuantities} />
            </section>
          )}
        </div>

        <aside className="booking__summary" aria-labelledby="summary-heading">
          <h2 id="summary-heading">{t('booking.summary')}</h2>
          <dl>
            <div>
              <dt>{t('booking.seats')}</dt>
              <dd>{chosen.length > 0 ? chosen.join(', ') : t('booking.noneSelected')}</dd>
            </div>
            {discount > 0 ? (
              <div>
                <dt>{t('booking.discount', { n: percent })}</dt>
                <dd>−{formatVnd(discount, locale)}</dd>
              </div>
            ) : null}
            {comboLines.length > 0 ? (
              <div>
                <dt>{t('booking.concessions')}</dt>
                <dd>
                  {comboLines.map((c) => (
                    <span key={c.id} className="booking__line">
                      {quantities[c.id]} × {c.name}
                    </span>
                  ))}
                  <span className="booking__line booking__line--sum">
                    +{formatVnd(concessions, locale)}
                  </span>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>{t('booking.total')}</dt>
              <dd className="booking__total">{formatVnd(total, locale)}</dd>
            </div>
          </dl>
          <p className="booking__hint">{t('booking.max', { n: MAX_SEATS })}</p>
          {notice ? (
            <p className="booking__notice" role="alert">
              {notice}
            </p>
          ) : null}
          {!user ? (
            <p className="booking__hint">
              {t('booking.guestNote')}{' '}
              <Link to="/login" state={{ from: `/booking/${showtimeId}` }}>
                {t('booking.loginRequired')}
              </Link>
            </p>
          ) : null}
          {isStaff ? (
            <p className="booking__notice" role="note">
              {t('booking.staffBlocked')}
            </p>
          ) : null}
          <Button
            onClick={() => void hold()}
            disabled={chosen.length === 0 || createBooking.isPending || isStaff}
          >
            {createBooking.isPending ? t('booking.holding') : t('booking.continue')}
          </Button>
        </aside>
      </div>
    </div>
  );
}
