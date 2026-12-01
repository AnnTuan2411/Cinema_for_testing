import { useQuery } from '@tanstack/react-query';

import { moviesApi } from './api';
import type { MovieFilters } from './types';

export const movieKeys = {
  all: ['movies'] as const,
  list: (filters: MovieFilters) => ['movies', 'list', filters] as const,
  detail: (id: number) => ['movies', 'detail', id] as const,
};

export function useMovies(filters: MovieFilters = {}) {
  return useQuery({ queryKey: movieKeys.list(filters), queryFn: () => moviesApi.list(filters) });
}

export function useMovie(id: number) {
  return useQuery({
    queryKey: movieKeys.detail(id),
    queryFn: () => moviesApi.get(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}
