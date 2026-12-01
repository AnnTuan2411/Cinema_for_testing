export type PaymentMethod = 'card' | 'ewallet' | 'bank_transfer';
export const PAYMENT_METHODS: PaymentMethod[] = ['card', 'ewallet', 'bank_transfer'];

export interface Payment {
  id: number;
  booking_id: number;
  method: PaymentMethod;
  amount_vnd: number;
  status: string;
  reference: string;
  created_at: string;
}

export interface PaymentInput {
  booking_id: number;
  method: PaymentMethod;
  /** Chỉ cần với đơn của khách (GST-004). */
  email?: string;
  pin?: string;
}

export interface GuestDetailsInput {
  email: string;
  pin: string;
}
