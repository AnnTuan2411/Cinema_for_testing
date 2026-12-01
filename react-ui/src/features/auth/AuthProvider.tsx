import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useMemo, type ReactNode } from 'react';

import { authApi } from './api';
import type { LoginInput, RegisterInput, User } from './types';

export interface AuthValue {
  user: User | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  /** Cập nhật user trong bộ nhớ đệm sau khi sửa hồ sơ (tên trên header đổi ngay). */
  setUser: (user: User) => void;
}

export const AuthContext = createContext<AuthValue | null>(null);
const ME_KEY = ['auth', 'me'] as const;

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery({
    queryKey: ME_KEY,
    queryFn: authApi.me,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const login = useCallback(
    async (input: LoginInput) => {
      const user = await authApi.login(input);
      queryClient.setQueryData(ME_KEY, user);
      return user;
    },
    [queryClient],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const user = await authApi.register(input);
      queryClient.setQueryData(ME_KEY, user);
      return user;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    await authApi.logout();
    queryClient.setQueryData(ME_KEY, null);
    queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' });
  }, [queryClient]);

  const setUser = useCallback(
    (user: User) => queryClient.setQueryData(ME_KEY, user),
    [queryClient],
  );

  const value = useMemo<AuthValue>(
    () => ({ user: data ?? null, loading: isPending, login, register, logout, setUser }),
    [data, isPending, login, register, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
