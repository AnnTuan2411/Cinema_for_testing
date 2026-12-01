export interface Showtime {
  id: number;
  movie_id: number;
  movie_title: string;
  room_id: number;
  room_name: string;
  cinema_id: number;
  cinema_name: string;
  starts_at: string;
  price_vnd: number;
}

export interface ShowtimeInput {
  movie_id: number;
  room_id: number;
  starts_at: string;
  price_vnd: number;
}

export type SeatKind = 'standard' | 'vip';
export type SeatStatus = 'available' | 'held' | 'booked';

export interface Seat {
  code: string;
  row: number;
  col: number;
  kind: SeatKind;
  status: SeatStatus;
  price_vnd: number;
}

export interface SeatMap {
  showtime_id: number;
  rows: number;
  cols: number;
  seats: Seat[];
}

export interface Room {
  id: number;
  name: string;
  seat_rows: number;
  seat_cols: number;
}

export interface Cinema {
  id: number;
  name: string;
  city: string;
  address: string;
  rooms: Room[];
}
