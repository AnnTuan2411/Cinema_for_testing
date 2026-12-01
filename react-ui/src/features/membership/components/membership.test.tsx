import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { I18nProvider } from '@/i18n';

import type { Membership, TierInfo } from '../types';
import { MembershipCard } from './MembershipCard';
import { TierLadder } from './TierLadder';

const TIERS: TierInfo[] = [
  { key: 'bronze', threshold_vnd: 0, discount_percent: 0 },
  { key: 'silver', threshold_vnd: 1_000_000, discount_percent: 3 },
  { key: 'gold', threshold_vnd: 3_000_000, discount_percent: 5 },
  { key: 'diamond', threshold_vnd: 8_000_000, discount_percent: 8 },
];

const base: Membership = {
  eligible: true,
  registered: true,
  card_number: 'CB0123456789',
  registered_at: '2026-11-25T10:00:00Z',
  tier: 'silver',
  discount_percent: 3,
  lifetime_spend_vnd: 1_200_000,
  next_tier: 'gold',
  next_threshold_vnd: 3_000_000,
  remaining_vnd: 1_800_000,
  progress_percent: 10,
  tiers: TIERS,
};

const wrap = (ui: React.ReactElement) => render(<I18nProvider>{ui}</I18nProvider>);

describe('MembershipCard', () => {
  it('shows tier, number, discount and the amount needed for the next tier', () => {
    const { container } = wrap(<MembershipCard membership={base} holderName="Lê Thị Hoa" />);
    expect(container.querySelector('.mcard--silver')).not.toBeNull();
    expect(screen.getByText('Bạc')).toBeInTheDocument();
    expect(screen.getByText('CB0123456789')).toBeInTheDocument();
    expect(screen.getByText('3%')).toBeInTheDocument();
    expect(screen.getByText(/1\.800\.000/)).toHaveTextContent('Vàng');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '10');
  });

  it('says so at the top tier', () => {
    wrap(
      <MembershipCard
        holderName="A"
        membership={{
          ...base,
          tier: 'diamond',
          discount_percent: 8,
          next_tier: null,
          remaining_vnd: null,
          next_threshold_vnd: null,
          progress_percent: 100,
        }}
      />,
    );
    expect(screen.getByText('Bạn đang ở hạng cao nhất.')).toBeInTheDocument();
  });

  it('renders the holder name as plain text', () => {
    const payload = '<img src=x onerror="window.__xss=1">';
    const { container } = wrap(<MembershipCard membership={base} holderName={payload} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain(payload);
  });
});

describe('TierLadder', () => {
  it('lists the 4 tiers and marks only the current one', () => {
    wrap(<TierLadder tiers={TIERS} current="gold" />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(4);
    const current = items.filter((li) => li.getAttribute('aria-current') === 'true');
    expect(current).toHaveLength(1);
    expect(within(current[0]!).getByText('Vàng')).toBeInTheDocument();
    expect(within(items[3]!).getByText('Giảm 8% giá vé')).toBeInTheDocument();
  });

  it('marks none when the user has no card', () => {
    wrap(<TierLadder tiers={TIERS} current={null} />);
    expect(screen.getAllByRole('listitem').some((li) => li.hasAttribute('aria-current'))).toBe(
      false,
    );
  });
});
