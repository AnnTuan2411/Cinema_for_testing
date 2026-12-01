import { useQuery } from '@tanstack/react-query';

import { concessionsApi } from './api';

export const comboKeys = { all: ['concessions'] as const };

export function useCombos() {
  return useQuery({ queryKey: comboKeys.all, queryFn: concessionsApi.list });
}
