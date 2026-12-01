import { http } from '@/lib/http';

import type { Cinema, SeatMap, Showtime } from './types';

export const showtimesApi = {
  list: (movieId: number) => http<Showtime[]>('/showtimes', { query: { movie_id: movieId } }),
  get: (id: number) => http<Showtime>(`/showtimes/${id}`),
  seats: (id: number) => http<SeatMap>(`/showtimes/${id}/seats`),
  cinemas: () => http<Cinema[]>('/cinemas'),
};
