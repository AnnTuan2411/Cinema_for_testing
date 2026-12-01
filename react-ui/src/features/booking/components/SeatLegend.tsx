import { useI18n } from '@/i18n';

import './SeatMap.css';

const ITEMS = [
  { cls: 'seat seat--available seat--standard', key: 'booking.legend.available' },
  { cls: 'seat seat--vip seat--available', key: 'booking.legend.vip' },
  { cls: 'seat seat--selected seat--standard', key: 'booking.legend.selected' },
  { cls: 'seat seat--held seat--standard', key: 'booking.legend.held' },
  { cls: 'seat seat--booked seat--standard', key: 'booking.legend.booked' },
] as const;

export function SeatLegend() {
  const { t } = useI18n();
  return (
    <ul className="seat-legend">
      {ITEMS.map((item) => (
        <li key={item.key}>
          <span className={item.cls} aria-hidden="true" />
          {t(item.key)}
        </li>
      ))}
    </ul>
  );
}
