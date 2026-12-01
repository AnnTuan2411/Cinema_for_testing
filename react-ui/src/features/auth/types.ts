export type Role = 'user' | 'admin';

export type Gender = 'male' | 'female' | 'other';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: Role;
  phone?: string | null;
  birth_date?: string | null;
  gender?: Gender | null;
  /** 0 = chưa có ảnh đại diện. */
  avatar_version?: number;
}

/** URL ảnh đại diện (cùng origin) hoặc undefined nếu chưa có; `v` để làm mới cache. */
export function avatarUrl(user: Pick<User, 'avatar_version'>): string | undefined {
  return user.avatar_version ? `/api/v1/profile/avatar?v=${user.avatar_version}` : undefined;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  full_name: string;
}
