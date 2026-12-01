export type TierKey = 'bronze' | 'silver' | 'gold' | 'diamond';

export interface TierInfo {
  key: TierKey;
  threshold_vnd: number;
  discount_percent: number;
}

export interface Membership {
  /** MEM-009: false với quản trị viên/nhân viên. */
  eligible: boolean;
  registered: boolean;
  card_number: string | null;
  registered_at: string | null;
  tier: TierKey | null;
  discount_percent: number;
  lifetime_spend_vnd: number;
  next_tier: TierKey | null;
  next_threshold_vnd: number | null;
  remaining_vnd: number | null;
  progress_percent: number;
  tiers: TierInfo[];
}
