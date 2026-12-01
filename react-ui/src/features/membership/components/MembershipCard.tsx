import { useI18n } from '@/i18n';
import { formatDate, formatVnd } from '@/lib/format';

import type { Membership } from '../types';
import './Membership.css';

interface MembershipCardProps {
  membership: Membership;
  holderName: string;
}

/** Thẻ thành viên (đã đăng ký). Mọi chuỗi (tên, số thẻ) chỉ render dạng text. */
export function MembershipCard({ membership, holderName }: MembershipCardProps) {
  const { t, locale } = useI18n();
  const tier = membership.tier ?? 'bronze';
  const since = membership.registered_at?.slice(0, 10);
  const nextName = membership.next_tier ? t(`membership.tier.${membership.next_tier}`) : null;

  return (
    <div className="mcard-wrap">
      <article className={`mcard mcard--${tier}`} aria-label={t('membership.title')}>
        <div className="mcard__top">
          <span className="mcard__brand">{t('brand.name')}</span>
          <span className="mcard__tier">{t(`membership.tier.${tier}`)}</span>
        </div>
        <p className="mcard__number">{membership.card_number}</p>
        <div className="mcard__bottom">
          <div>
            <span className="mcard__label">{t('membership.holder')}</span>
            <span className="mcard__holder">{holderName}</span>
          </div>
          <div className="mcard__right">
            <span className="mcard__label">{t('membership.discountLabel')}</span>
            <span className="mcard__discount">{membership.discount_percent}%</span>
          </div>
        </div>
      </article>

      <div className="mprogress">
        <div className="mprogress__row">
          <span>
            {t('membership.spent', { amount: formatVnd(membership.lifetime_spend_vnd, locale) })}
          </span>
          {since ? <span>{t('membership.since', { date: formatDate(since, locale) })}</span> : null}
        </div>
        <div
          className="mprogress__track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={membership.progress_percent}
          aria-label={t('membership.progress')}
        >
          <span className="mprogress__bar" style={{ width: `${membership.progress_percent}%` }} />
        </div>
        <p className="mprogress__note">
          {nextName && membership.remaining_vnd !== null
            ? t('membership.next', {
                amount: formatVnd(membership.remaining_vnd, locale),
                tier: nextName,
              })
            : t('membership.top')}
        </p>
      </div>
    </div>
  );
}
