import { ApiError, http } from '@/lib/http';

import type { LoginInput, RegisterInput, User } from './types';

export const authApi = {
  /** 401 nghĩa là chưa đăng nhập: trả null thay vì ném lỗi. */
  async me(): Promise<User | null> {
    try {
      return await http<User>('/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
  login: (input: LoginInput) => http<User>('/auth/login', { method: 'POST', body: input }),
  register: (input: RegisterInput) => http<User>('/auth/register', { method: 'POST', body: input }),
  logout: () => http<void>('/auth/logout', { method: 'POST' }),
};
