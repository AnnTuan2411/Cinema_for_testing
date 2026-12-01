import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useEventStream } from '@/lib/useEventStream';

import { bookingApi } from './api';

export const bookingKeys = {
  mine: ['bookings', 'mine'] as const,
  detail: (id: number) => ['bookings', 'detail', id] as const,
};

/** Danh sách vé của tôi: tự cập nhật khi đơn hết hạn giữ ghế, được thanh toán hay bị huỷ. */
export function useMyBookings() {
  const queryClient = useQueryClient();
  useEventStream('/stream/me', () => {
    void queryClient.invalidateQueries({ queryKey: ['bookings'] });
  });
  return useQuery({ queryKey: bookingKeys.mine, queryFn: bookingApi.mine, staleTime: 0 });
}

/** Một đơn (trang thanh toán): trạng thái đổi (hết hạn, đã thanh toán) là thấy ngay, không cần tải lại. */
export function useBooking(id: number) {
  const queryClient = useQueryClient();
  const valid = Number.isInteger(id) && id > 0;
  useEventStream(valid ? `/stream/bookings/${id}` : null, () => {
    void queryClient.invalidateQueries({ queryKey: bookingKeys.detail(id) });
  });
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn: () => bookingApi.get(id),
    enabled: valid,
    staleTime: 0,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bookingApi.create,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['showtimes', 'seats'] }),
  });
}

export function useLookupTicket() {
  return useMutation({ mutationFn: bookingApi.lookup });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bookingApi.cancel,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });
}
