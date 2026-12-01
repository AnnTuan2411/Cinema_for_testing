import { http } from '@/lib/http';

import type { Membership } from './types';

export const membershipApi = {
  get: () => http<Membership>('/membership'),
  register: () => http<Membership>('/membership/register', { method: 'POST' }),
};
