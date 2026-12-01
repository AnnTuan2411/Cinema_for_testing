import { http } from '@/lib/http';

import type { Combo } from './types';

export const concessionsApi = {
  list: () => http<Combo[]>('/concessions'),
};
