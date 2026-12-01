import type { Gender, User } from '@/features/auth';
import { http } from '@/lib/http';

export interface ProfileInput {
  full_name: string;
  phone: string | null;
  birth_date: string | null;
  gender: Gender | null;
}

export interface PasswordInput {
  current_password: string;
  new_password: string;
}

export const profileApi = {
  update: (input: ProfileInput) => http<User>('/profile', { method: 'PUT', body: input }),
  changePassword: (input: PasswordInput) =>
    http<void>('/profile/password', { method: 'PUT', body: input }),
  /** Gửi byte ảnh thô; máy chủ xác thực và nén lại thành WebP 256×256. */
  uploadAvatar: (file: Blob) => http<User>('/profile/avatar', { method: 'PUT', raw: file }),
  removeAvatar: () => http<User>('/profile/avatar', { method: 'DELETE' }),
};
