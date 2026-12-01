import { EmptyState, ErrorState, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import { formatVnd } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { useCombos } from '../hooks';
import { MAX_COMBO_QTY, comboImageUrl, type Combo } from '../types';
import { ComboArt } from './ComboArt';
import './Concessions.css';

/** combo_id -> số lượng (chỉ giữ số lượng > 0). */
export type ComboQuantities = Record<number, number>;

interface ComboPickerProps {
  quantities: ComboQuantities;
  onChange: (next: ComboQuantities) => void;
}

/** CON-002: chọn combo + số lượng (0–10). Giá hiển thị chỉ để xem; máy chủ tính tiền thật. */
export function ComboPicker({ quantities, onChange }: ComboPickerProps) {
  const { t, tError, locale } = useI18n();
  const { data, isPending, error, refetch } = useCombos();

  if (isPending) return <Spinner />;
  if (error) {
    return (
      <ErrorState
        message={tError(error instanceof ApiError ? error.code : 'unknown')}
        onRetry={() => void refetch()}
      />
    );
  }
  if (!data || data.length === 0) return <EmptyState>{t('concessions.empty')}</EmptyState>;

  function setQty(combo: Combo, qty: number) {
    const next = { ...quantities };
    if (qty <= 0) delete next[combo.id];
    else next[combo.id] = Math.min(MAX_COMBO_QTY, qty);
    onChange(next);
  }

  return (
    <ul className="combopicker">
      {data.map((combo) => {
        const qty = quantities[combo.id] ?? 0;
        return (
          <li key={combo.id} className={`combopicker__item${qty > 0 ? ' is-selected' : ''}`}>
            <div className="combopicker__art">
              <ComboArt kind={combo.kind} hue={combo.hue} src={comboImageUrl(combo)} />
            </div>
            <div className="combopicker__info">
              <h3>{combo.name}</h3>
              {combo.description ? <p>{combo.description}</p> : null}
              <strong>{formatVnd(combo.price_vnd, locale)}</strong>
            </div>
            <div className="stepper" role="group" aria-label={combo.name}>
              <button
                type="button"
                aria-label={t('concessions.decrease', { name: combo.name })}
                disabled={qty === 0}
                onClick={() => setQty(combo, qty - 1)}
              >
                −
              </button>
              <output aria-live="polite">{qty}</output>
              <button
                type="button"
                aria-label={t('concessions.increase', { name: combo.name })}
                disabled={qty >= MAX_COMBO_QTY}
                onClick={() => setQty(combo, qty + 1)}
              >
                +
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
