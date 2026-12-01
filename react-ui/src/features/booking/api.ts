import { http } from '@/lib/http';

import type { Booking, BookingInput, LookupInput } from './types';

export const bookingApi = {
  create: (input: BookingInput) => http<Booking>('/bookings', { method: 'POST', body: input }),
  mine: () => http<Booking[]>('/bookings/me'),
  get: (id: number) => http<Booking>(`/bookings/${id}`),
  lookup: (input: LookupInput) =>
    http<Booking>('/bookings/lookup', { method: 'POST', body: input }),
  cancel: (id: number) => http<Booking>(`/bookings/${id}/cancel`, { method: 'POST' }),
};
