import { useMemo, type CSSProperties } from 'react';

import { useI18n } from '@/i18n';
import { formatVnd } from '@/lib/format';
import type { Seat, SeatMap as SeatMapData } from '@/features/showtimes';

import './SeatMap.css';

interface SeatMapProps {
  map: SeatMapData;
  selected: ReadonlySet<string>;
  maxReached: boolean;
  onToggle: (code: string) => void;
}

function rowLabel(row: number): string {
  return String.fromCharCode(65 + row);
}

export function SeatMap({ map, selected, maxReached, onToggle }: SeatMapProps) {
  const { t, locale } = useI18n();
  const aisleAfter = Math.floor(map.cols / 2);

  const rows = useMemo(() => {
    const grouped = new Map<number, Seat[]>();
    for (const seat of map.seats) grouped.set(seat.row, [...(grouped.get(seat.row) ?? []), seat]);
    return [...grouped.entries()].sort((a, b) => a[0] - b[0]);
  }, [map.seats]);

  function statusLabel(seat: Seat, isSelected: boolean): string {
    if (isSelected) return t('booking.legend.selected');
    if (seat.status === 'held') return t('booking.legend.held');
    if (seat.status === 'booked') return t('booking.legend.booked');
    return t('booking.legend.available');
  }

  return (
    <div className="seatmap">
      <div className="seatmap__screen" aria-hidden="true">
        <span>{t('booking.screen')}</span>
      </div>
      <div className="seatmap__scroll" data-lenis-prevent>
        <div
          className="seatmap__grid"
          style={{ '--cols': map.cols + 1 } as CSSProperties}
          role="group"
          aria-label={t('booking.title')}
        >
          {rows.map(([row, seats]) => (
            <div className="seatmap__row" key={row}>
              <span className="seatmap__label" aria-hidden="true">
                {rowLabel(row)}
              </span>
              <div className="seatmap__seats" style={{ '--cols': map.cols + 1 } as CSSProperties}>
                {seats.map((seat) => {
                  const isSelected = selected.has(seat.code);
                  const unavailable = seat.status !== 'available';
                  const blocked = unavailable || (!isSelected && maxReached);
                  const state = isSelected ? 'selected' : seat.status;
                  return (
                    <button
                      key={seat.code}
                      type="button"
                      className={`seat seat--${state} seat--${seat.kind}`}
                      style={{ gridColumn: seat.col > aisleAfter ? seat.col + 1 : seat.col }}
                      disabled={blocked}
                      aria-pressed={isSelected}
                      aria-label={t('booking.seatAria', {
                        code: seat.code,
                        kind: t(`booking.kind.${seat.kind}`),
                        price: formatVnd(seat.price_vnd, locale),
                        status: statusLabel(seat, isSelected),
                      })}
                      onClick={() => onToggle(seat.code)}
                    >
                      <span aria-hidden="true">{seat.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
