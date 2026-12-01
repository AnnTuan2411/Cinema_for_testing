import { Button, ErrorState, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/http';

import { useMembership, useRegisterMembership } from '../hooks';
import { MembershipCard } from './MembershipCard';
import { TierLadder } from './TierLadder';
import './Membership.css';

/** MEM-006: thẻ + tiến độ + bậc thang; chưa đăng ký thì mời đăng ký. */
export function MembershipSection({ holderName }: { holderName: string }) {
  const { t, tError } = useI18n();
  const query = useMembership();
  const register = useRegisterMembership();

  if (query.isPending) return <Spinner />;
  if (query.error || !query.data) {
    return (
      <ErrorState
        message={tError(query.error instanceof ApiError ? query.error.code : 'unknown')}
        onRetry={() => void query.refetch()}
      />
    );
  }
  const membership = query.data;

  return (
    <section className="msection" aria-labelledby="membership-heading">
      <h2 id="membership-heading">{t('membership.title')}</h2>
      {membership.registered ? (
        <MembershipCard membership={membership} holderName={holderName} />
      ) : (
        <div className="msection__join">
          <p>{t('membership.intro')}</p>
          {register.error ? (
            <p className="msection__error" role="alert">
              {tError(register.error instanceof ApiError ? register.error.code : 'unknown')}
            </p>
          ) : null}
          <Button onClick={() => register.mutate()} disabled={register.isPending}>
            {register.isPending ? t('membership.registering') : t('membership.register')}
          </Button>
        </div>
      )}
      <TierLadder tiers={membership.tiers} current={membership.tier} />
    </section>
  );
}
