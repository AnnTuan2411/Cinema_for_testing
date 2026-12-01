import { useMutation, useQueryClient } from '@tanstack/react-query';

import { paymentApi } from './api';

export function usePay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: paymentApi.pay,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });
}
