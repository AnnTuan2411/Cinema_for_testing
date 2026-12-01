import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ComboInput } from '@/features/concessions';
import type { MovieInput } from '@/features/movies';
import type { ShowtimeInput } from '@/features/showtimes';

import { adminApi } from './api';
import type { ImageChange } from './types';

const KEYS = {
  stats: ['admin', 'stats'] as const,
  bookings: ['admin', 'bookings'] as const,
  showtimes: ['admin', 'showtimes'] as const,
};

export function useStats() {
  return useQuery({ queryKey: KEYS.stats, queryFn: adminApi.stats, staleTime: 0 });
}

export function useAdminBookings() {
  return useQuery({ queryKey: KEYS.bookings, queryFn: adminApi.bookings, staleTime: 0 });
}

export function useAdminShowtimes() {
  return useQuery({ queryKey: KEYS.showtimes, queryFn: adminApi.showtimes, staleTime: 0 });
}

/** Sau mọi thay đổi dữ liệu admin: làm mới thống kê và danh sách công khai. */
function useInvalidateAll() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin'] }),
      queryClient.invalidateQueries({ queryKey: ['movies'] }),
      queryClient.invalidateQueries({ queryKey: ['showtimes'] }),
    ]);
}

export function useAdminUsers(q: string) {
  return useQuery({
    queryKey: ['admin', 'users', q] as const,
    queryFn: () => adminApi.users(q || undefined),
    staleTime: 0,
  });
}

export function useAdminCombos() {
  return useQuery({
    queryKey: ['admin', 'combos'] as const,
    queryFn: adminApi.combos,
    staleTime: 0,
  });
}

/**
 * Lưu phim/combo rồi áp dụng thay đổi ảnh. Nếu bản ghi đã lưu mà ảnh lỗi, ném `PartialSaveError`
 * kèm bản ghi để giao diện chuyển sang chế độ sửa (tránh tạo trùng khi bấm lưu lần nữa).
 */
export class PartialSaveError<T> extends Error {
  constructor(
    readonly item: T,
    readonly cause: unknown,
  ) {
    super('partial_save');
  }
}

async function withImage<T extends { id: number }>(
  saved: T,
  image: ImageChange | undefined,
  upload: (id: number, file: Blob) => Promise<T>,
  remove: (id: number) => Promise<T>,
  hasImage: (item: T) => boolean,
): Promise<T> {
  try {
    if (image?.file) return await upload(saved.id, image.file);
    if (image?.remove && hasImage(saved)) return await remove(saved.id);
    return saved;
  } catch (error) {
    throw new PartialSaveError(saved, error);
  }
}

export function useSaveCombo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
      image,
    }: {
      id: number | null;
      input: ComboInput;
      image?: ImageChange;
    }) => {
      const saved =
        id === null ? await adminApi.createCombo(input) : await adminApi.updateCombo(id, input);
      return withImage(
        saved,
        image,
        adminApi.uploadComboImage,
        adminApi.removeComboImage,
        (c) => c.image_version > 0,
      );
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'combos'] }),
        queryClient.invalidateQueries({ queryKey: ['concessions'] }),
      ]),
  });
}

export function useDeleteCombo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.deleteCombo,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'combos'] }),
        queryClient.invalidateQueries({ queryKey: ['concessions'] }),
      ]),
  });
}

export function useVerifyTickets() {
  return useMutation({ mutationFn: adminApi.verifyTickets });
}

export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.checkIn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] }),
  });
}

export function useSaveMovie() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: async ({
      id,
      input,
      image,
    }: {
      id: number | null;
      input: MovieInput;
      image?: ImageChange;
    }) => {
      const saved =
        id === null ? await adminApi.createMovie(input) : await adminApi.updateMovie(id, input);
      return withImage(
        saved,
        image,
        adminApi.uploadPoster,
        adminApi.removePoster,
        (m) => m.poster_version > 0,
      );
    },
    onSuccess: invalidate,
    onError: (error) => {
      // Phim đã lưu dù ảnh lỗi: vẫn làm mới danh sách
      if (error instanceof PartialSaveError) void invalidate();
    },
  });
}

export function useDeleteMovie() {
  const invalidate = useInvalidateAll();
  return useMutation({ mutationFn: adminApi.deleteMovie, onSuccess: invalidate });
}

export function useSaveShowtime() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: ShowtimeInput }) =>
      id === null ? adminApi.createShowtime(input) : adminApi.updateShowtime(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteShowtime() {
  const invalidate = useInvalidateAll();
  return useMutation({ mutationFn: adminApi.deleteShowtime, onSuccess: invalidate });
}
