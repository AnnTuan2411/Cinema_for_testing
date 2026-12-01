import { useI18n } from '@/i18n';
import { formatVnd } from '@/lib/format';

import type { TierInfo, TierKey } from '../types';
import './Membership.css';

interface TierLadderProps {
  tiers: TierInfo[];
  current: TierKey | null;
}

/** Bậc thang 4 hạng: ngưỡng chi tiêu và % giảm giá; hạng hiện tại được đánh dấu. */
export function TierLadder({ tiers, current }: TierLadderProps) {
  const { t, locale } = useI18n();
  return (
    <ol className="ladder" aria-label={t('membership.ladder')}>
      {tiers.map((tier) => (
        <li
          key={tier.key}
          className={`ladder__item ladder__item--${tier.key}${tier.key === current ? ' is-current' : ''}`}
          aria-current={tier.key === current ? 'true' : undefined}
        >
          <span className="ladder__dot" aria-hidden="true" />
          <span className="ladder__name">{t(`membership.tier.${tier.key}`)}</span>
          <span className="ladder__need">
            {tier.threshold_vnd === 0
              ? t('membership.threshold.zero')
              : t('membership.threshold', { amount: formatVnd(tier.threshold_vnd, locale) })}
          </span>
          <span className="ladder__perk">
            {t('membership.discount', { n: tier.discount_percent })}
          </span>
        </li>
      ))}
    </ol>
  );
}
