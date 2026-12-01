import type { Showtime } from '@/features/showtimes';

export type BookingStatus = 'pending' | 'paid' | 'cancelled' | 'expired';

export const MAX_SEATS = 8;

export interface Booking {
  id: number;
  status: BookingStatus;
  total_vnd: number;
  /** Tạm tính trước giảm giá thành viên. */
  subtotal_vnd: number;
  discount_percent: number;
  discount_vnd: number;
  /** Tiền combo bắp nước (không được giảm giá thành viên). */
  concessions_vnd: number;
  items: BookingItem[];
  ticket_code: string;
  seat_codes: string[];
  expires_at: string;
  created_at: string;
  is_guest: boolean;
  checked_in_at: string | null;
  showtime: Showtime;
}

export interface LookupInput {
  ticket_code: string;
  email: string;
  pin: string;
}

export interface BookingItem {
  combo_id: number | null;
  name: string;
  unit_price_vnd: number;
  quantity: number;
}

export interface BookingInput {
  showtime_id: number;
  seat_codes: string[];
  /** Giá do máy chủ tính; client chỉ gửi mã combo và số lượng. */
  items?: { combo_id: number; quantity: number }[];
}
