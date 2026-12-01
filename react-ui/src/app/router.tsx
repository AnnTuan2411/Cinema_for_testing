import type { ComponentType } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';

import { RootLayout } from '@/components/layout/RootLayout';
import { Spinner } from '@/components/ui';
import { AdminLayout } from '@/features/admin';
import { RequireAdmin, RequireAuth, RequireNotAdmin } from '@/features/auth';

/** Mỗi trang tải lười (code-splitting) để bundle đầu nhỏ. */
const page = (load: () => Promise<{ default: ComponentType }>) => ({
  lazy: async () => ({ Component: (await load()).default }),
});

const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    HydrateFallback: Spinner,
    children: [
      { index: true, ...page(() => import('@/features/home/pages/HomePage')) },
      { path: 'movies', ...page(() => import('@/features/movies/pages/MoviesPage')) },
      {
        path: 'movies/:movieId',
        ...page(() => import('@/features/movies/pages/MovieDetailPage')),
      },
      // ADM-016: admin không được đặt vé / mua combo → chặn ngay ở các route này.
      {
        element: <RequireNotAdmin />,
        children: [
          {
            path: 'booking/:showtimeId',
            ...page(() => import('@/features/booking/pages/SeatSelectionPage')),
          },
          // Thanh toán và tra cứu mở cho khách; quyền truy cập từng đơn do máy chủ kiểm tra (cookie).
          {
            path: 'checkout/:bookingId',
            ...page(() => import('@/features/payment/pages/CheckoutPage')),
          },
          { path: 'menu', ...page(() => import('@/features/concessions/pages/MenuPage')) },
        ],
      },
      { path: 'lookup', ...page(() => import('@/features/booking/pages/LookupTicketPage')) },
      { path: 'login', ...page(() => import('@/features/auth/pages/LoginPage')) },
      { path: 'register', ...page(() => import('@/features/auth/pages/RegisterPage')) },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <RequireNotAdmin />,
            children: [
              {
                path: 'tickets',
                ...page(() => import('@/features/booking/pages/MyBookingsPage')),
              },
            ],
          },
          { path: 'profile', ...page(() => import('@/features/profile/pages/ProfilePage')) },
        ],
      },
      {
        path: 'admin',
        element: <RequireAdmin />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {
                index: true,
                ...page(() => import('@/features/admin/pages/AdminDashboardPage')),
              },
              {
                path: 'movies',
                ...page(() => import('@/features/admin/pages/AdminMoviesPage')),
              },
              {
                path: 'showtimes',
                ...page(() => import('@/features/admin/pages/AdminShowtimesPage')),
              },
              {
                path: 'combos',
                ...page(() => import('@/features/admin/pages/AdminCombosPage')),
              },
              {
                path: 'users',
                ...page(() => import('@/features/admin/pages/AdminUsersPage')),
              },
              {
                path: 'checkin',
                ...page(() => import('@/features/admin/pages/AdminCheckInPage')),
              },
              {
                path: 'bookings',
                ...page(() => import('@/features/admin/pages/AdminBookingsPage')),
              },
            ],
          },
        ],
      },
      { path: '*', ...page(() => import('./NotFoundPage')) },
    ],
  },
];

export const router = createBrowserRouter(routes);
