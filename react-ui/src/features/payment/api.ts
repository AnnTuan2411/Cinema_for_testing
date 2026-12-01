import { http } from '@/lib/http';

import type { Payment, PaymentInput } from './types';

export const paymentApi = {
  pay: (input: PaymentInput) => http<Payment>('/payments', { method: 'POST', body: input }),
};
