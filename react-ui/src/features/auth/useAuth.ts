import { useContext } from 'react';

import { AuthContext, type AuthValue } from './AuthProvider';

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth phải nằm trong <AuthProvider>');
  return value;
}
