import type { Combo, ComboInput } from '@/features/concessions';
import type { Movie, MovieInput } from '@/features/movies';
import type { Showtime, ShowtimeInput } from '@/features/showtimes';
import { http } from '@/lib/http';

import type { AdminBooking, AdminUser, Stats, VerifyTicketInput } from './types';

export const adminApi = {
  stats: () => http<Stats>('/admin/stats'),
  bookings: () => http<AdminBooking[]>('/admin/bookings'),
  users: (q?: string) => http<AdminUser[]>('/admin/users', { query: { q } }),
  combos: () => http<Combo[]>('/admin/combos'),
  createCombo: (input: ComboInput) => http<Combo>('/admin/combos', { method: 'POST', body: input }),
  updateCombo: (id: number, input: ComboInput) =>
    http<Combo>(`/admin/combos/${id}`, { method: 'PUT', body: input }),
  deleteCombo: (id: number) => http<void>(`/admin/combos/${id}`, { method: 'DELETE' }),
  /** Gửi byte ảnh thô; máy chủ xác thực và nén lại thành WebP. */
  uploadPoster: (id: number, file: Blob) =>
    http<Movie>(`/admin/movies/${id}/poster`, { method: 'PUT', raw: file }),
  removePoster: (id: number) => http<Movie>(`/admin/movies/${id}/poster`, { method: 'DELETE' }),
  uploadComboImage: (id: number, file: Blob) =>
    http<Combo>(`/admin/combos/${id}/image`, { method: 'PUT', raw: file }),
  removeComboImage: (id: number) => http<Combo>(`/admin/combos/${id}/image`, { method: 'DELETE' }),
  verifyTickets: (input: VerifyTicketInput) =>
    http<AdminBooking[]>('/admin/tickets/verify', { method: 'POST', body: input }),
  checkIn: (id: number) => http<AdminBooking>(`/admin/tickets/${id}/check-in`, { method: 'POST' }),
  createMovie: (input: MovieInput) => http<Movie>('/admin/movies', { method: 'POST', body: input }),
  updateMovie: (id: number, input: MovieInput) =>
    http<Movie>(`/admin/movies/${id}`, { method: 'PUT', body: input }),
  deleteMovie: (id: number) => http<void>(`/admin/movies/${id}`, { method: 'DELETE' }),
  showtimes: () => http<Showtime[]>('/admin/showtimes'),
  createShowtime: (input: ShowtimeInput) =>
    http<Showtime>('/admin/showtimes', { method: 'POST', body: input }),
  updateShowtime: (id: number, input: ShowtimeInput) =>
    http<Showtime>(`/admin/showtimes/${id}`, { method: 'PUT', body: input }),
  deleteShowtime: (id: number) => http<void>(`/admin/showtimes/${id}`, { method: 'DELETE' }),
};
