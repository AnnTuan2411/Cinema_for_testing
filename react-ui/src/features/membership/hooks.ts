import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { membershipApi } from './api';

export const MEMBERSHIP_KEY = ['membership'] as const;

/** Chỉ gọi khi đã đăng nhập (enabled). */
export function useMembership(enabled = true) {
  return useQuery({
    queryKey: MEMBERSHIP_KEY,
    queryFn: membershipApi.get,
    enabled,
    staleTime: 0,
  });
}

export function useRegisterMembership() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: membershipApi.register,
    onSuccess: (data) => queryClient.setQueryData(MEMBERSHIP_KEY, data),
  });
}
