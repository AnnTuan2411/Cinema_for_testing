import { EmptyState, ErrorState, Reveal, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import { formatVnd } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { ComboArt } from '../components/ComboArt';
import { useCombos } from '../hooks';
import { comboImageUrl } from '../types';
import '../components/Concessions.css';
import './MenuPage.css';

/** CON-001: menu bắp nước công khai (chỉ xem; đặt kèm đơn vé ở bước chọn ghế). */
export default function MenuPage() {
  const { t, tError, locale } = useI18n();
  const { data, isPending, error, refetch } = useCombos();

  return (
    <div className="container page menu">
      <div>
        <h1 className="page-title">{t('concessions.title')}</h1>
        <p className="menu__intro">{t('concessions.intro')}</p>
      </div>
      {isPending ? <Spinner /> : null}
      {error ? (
        <ErrorState
          message={tError(error instanceof ApiError ? error.code : 'unknown')}
          onRetry={() => void refetch()}
        />
      ) : null}
      {data && data.length === 0 ? <EmptyState>{t('concessions.empty')}</EmptyState> : null}
      {data && data.length > 0 ? (
        <Reveal stagger="[data-reveal-item]">
          <ul className="menu__grid">
            {data.map((combo) => (
              <li key={combo.id} className="menu__card" data-reveal-item>
                <ComboArt kind={combo.kind} hue={combo.hue} src={comboImageUrl(combo)} />
                <h2>{combo.name}</h2>
                {combo.description ? <p>{combo.description}</p> : null}
                <strong>{formatVnd(combo.price_vnd, locale)}</strong>
              </li>
            ))}
          </ul>
        </Reveal>
      ) : null}
    </div>
  );
}
