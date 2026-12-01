import { RouterProvider } from 'react-router-dom';

import { AuthProvider } from '@/features/auth';
import { I18nProvider } from '@/i18n';

import { QueryProvider } from './providers/QueryProvider';
import { SmoothScrollProvider } from './providers/SmoothScrollProvider';
import { router } from './router';

export function App() {
  return (
    <QueryProvider>
      <I18nProvider>
        <AuthProvider>
          <SmoothScrollProvider>
            <RouterProvider router={router} />
          </SmoothScrollProvider>
        </AuthProvider>
      </I18nProvider>
    </QueryProvider>
  );
}
