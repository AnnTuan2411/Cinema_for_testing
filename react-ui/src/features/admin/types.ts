import type { Booking } from '@/features/booking';

export interface DailyPoint {
  /** YYYY-MM-DD theo giờ Việt Nam. */
  date: string;
  revenue_vnd: number;
  tickets: number;
}

export interface MoviePoint {
  movie_id: number;
  title: string;
  tickets: number;
  revenue_vnd: number;
}

export interface Stats {
  movies: number;
  showtimes: number;
  paid_orders: number;
  tickets_sold: number;
  revenue_vnd: number;
  revenue_by_day: DailyPoint[];
  top_movies: MoviePoint[];
}

/** Thay đổi ảnh đi kèm lần lưu phim/combo: ảnh mới (file) hoặc xoá ảnh hiện có (remove). */
export interface ImageChange {
  file: File | null;
  remove: boolean;
}

/** ADM-007: chỉ đọc. Không có mật khẩu/băm trong dữ liệu này. */
export interface AdminUser {
  id: number;
  email: string;
  full_name: string;
  phone: string | null;
  birth_date: string | null;
  gender: 'male' | 'female' | 'other' | null;
  role: string;
  created_at: string;
}

export interface VerifyTicketInput {
  ticket_code?: string;
  email?: string;
  pin?: string;
}

export interface AdminBooking extends Booking {
  user_email: string;
  user_name: string;
}
