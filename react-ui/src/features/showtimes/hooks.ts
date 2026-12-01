import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useEventStream } from '@/lib/useEventStream';

import { showtimesApi } from './api';

export const showtimeKeys = {
  byMovie: (movieId: number) => ['showtimes', 'movie', movieId] as const,
  detail: (id: number) => ['showtimes', 'detail', id] as const,
  seats: (id: number) => ['showtimes', 'seats', id] as const,
  cinemas: ['cinemas'] as const,
};

export function useMovieShowtimes(movieId: number) {
  return useQuery({
    queryKey: showtimeKeys.byMovie(movieId),
    queryFn: () => showtimesApi.list(movieId),
  });
}

export function useShowtime(id: number) {
  return useQuery({
    queryKey: showtimeKeys.detail(id),
    queryFn: () => showtimesApi.get(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}

/**
 * Sơ đồ ghế cập nhật THỜI GIAN THỰC: backend báo qua SSE khi ghế được giữ/mua/nhả (kể cả hết hạn giữ).
 * Vẫn tải lại chậm 60 giây một lần để dự phòng nếu kênh realtime bị chặn.
 */
export function useSeatMap(id: number) {
  const queryClient = useQueryClient();
  const valid = Number.isInteger(id) && id > 0;
  useEventStream(valid ? `/stream/showtimes/${id}/seats` : null, () => {
    void queryClient.invalidateQueries({ queryKey: showtimeKeys.seats(id) });
  });
  return useQuery({
    queryKey: showtimeKeys.seats(id),
    queryFn: () => showtimesApi.seats(id),
    enabled: valid,
    staleTime: 0,
    refetchInterval: 60_000,
  });
}

export function useCinemas() {
  return useQuery({ queryKey: showtimeKeys.cinemas, queryFn: showtimesApi.cinemas });
}
