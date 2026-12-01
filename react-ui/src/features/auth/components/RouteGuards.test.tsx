import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RequireNotAdmin } from './RouteGuards';

const auth = vi.hoisted(() => ({
  value: { user: null as null | { role: string }, loading: false },
}));
vi.mock('../useAuth', () => ({ useAuth: () => auth.value }));

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<RequireNotAdmin />}>
          <Route path="/booking/1" element={<p>Trang đặt vé</p>} />
          <Route path="/menu" element={<p>Trang menu</p>} />
        </Route>
        <Route path="/admin" element={<p>Trang quản trị</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('RequireNotAdmin (ADM-016: admin không được vào đặt vé / combo)', () => {
  beforeEach(() => {
    auth.value = { user: null, loading: false };
  });

  it('redirects an admin away from the booking page to /admin', () => {
    auth.value = { user: { role: 'admin' }, loading: false };
    renderAt('/booking/1');
    expect(screen.queryByText('Trang đặt vé')).toBeNull();
    expect(screen.getByText('Trang quản trị')).toBeInTheDocument();
  });

  it('redirects an admin away from the combo menu too', () => {
    auth.value = { user: { role: 'admin' }, loading: false };
    renderAt('/menu');
    expect(screen.getByText('Trang quản trị')).toBeInTheDocument();
  });

  it('lets guests and regular users in', () => {
    renderAt('/booking/1');
    expect(screen.getByText('Trang đặt vé')).toBeInTheDocument();
  });

  it('lets a regular user in', () => {
    auth.value = { user: { role: 'user' }, loading: false };
    renderAt('/menu');
    expect(screen.getByText('Trang menu')).toBeInTheDocument();
  });
});
