import { http } from '@/lib/http';

import type { Movie, MovieFilters } from './types';

export const moviesApi = {
  list: (filters: MovieFilters = {}) =>
    http<Movie[]>('/movies', {
      query: { q: filters.q, genre: filters.genre, status: filters.status },
    }),
  get: (id: number) => http<Movie>(`/movies/${id}`),
};
