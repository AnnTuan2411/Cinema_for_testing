export type MovieStatus = 'now_showing' | 'coming_soon';
export type AgeRating = 'P' | 'T13' | 'T16' | 'T18';

export const GENRES = [
  'action',
  'drama',
  'comedy',
  'sci-fi',
  'horror',
  'romance',
  'animation',
  'thriller',
] as const;
export const AGE_RATINGS: AgeRating[] = ['P', 'T13', 'T16', 'T18'];

/** Dữ liệu phim từ API. Mọi chuỗi chỉ được hiển thị bằng JSX (dạng text). */
export interface Movie {
  id: number;
  title: string;
  synopsis: string;
  genres: string[];
  duration_minutes: number;
  age_rating: AgeRating;
  release_date: string;
  poster_hue: number;
  score: number;
  status: MovieStatus;
  /** 0 = chưa có ảnh poster (dùng hình minh hoạ tự sinh). */
  poster_version: number;
}

export type MovieInput = Omit<Movie, 'id' | 'status' | 'poster_version'>;

/** URL poster công khai (cùng origin), kèm version để làm mới cache; undefined nếu chưa có ảnh. */
export function posterUrl(movie: Pick<Movie, 'id' | 'poster_version'>): string | undefined {
  return movie.poster_version
    ? `/api/v1/movies/${movie.id}/poster?v=${movie.poster_version}`
    : undefined;
}

export interface MovieFilters {
  q?: string;
  genre?: string;
  status?: MovieStatus;
}
