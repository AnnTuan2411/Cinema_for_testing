/**
 * Tự kiểm tra chống XSS (SEC-XSS-001/002): dữ liệu độc hại phải hiển thị như văn bản thuần,
 * không tạo phần tử/handler và không chạy mã.
 */
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';

import { Poster } from '@/components/ui';
import { Header } from '@/components/layout/Header';
import { AuthContext, type AuthValue } from '@/features/auth/AuthProvider';
import { TicketCard } from '@/features/booking';
import type { Booking } from '@/features/booking';
import { MovieCard } from '@/features/movies/components/MovieCard';
import type { Movie } from '@/features/movies';
import { I18nProvider } from '@/i18n';

const PAYLOADS = [
  '<script>window.__xss = 1</script>',
  '"><img src=x onerror="window.__xss = 1">',
  '<svg onload="window.__xss = 1"></svg>',
  '\'><iframe srcdoc="<script>window.__xss=1</script>"></iframe>',
  // eslint-disable-next-line no-script-url -- payload tấn công cố ý, chỉ dùng làm dữ liệu test
  'javascript:window.__xss=1',
];

declare global {
  interface Window {
    __xss?: number;
  }
}

function withProviders(ui: ReactElement) {
  return (
    <I18nProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </I18nProvider>
  );
}

function assertInert(container: HTMLElement, payload: string) {
  // 1. Không có phần tử nguy hiểm nào được tạo ra từ dữ liệu.
  expect(container.querySelector('script, img, svg, iframe, object, embed, style')).toBeNull();
  // 2. Không phần tử nào có thuộc tính xử lý sự kiện (onerror, onload…).
  for (const el of Array.from(container.querySelectorAll('*'))) {
    for (const attr of Array.from(el.attributes)) {
      expect(attr.name.startsWith('on'), `${el.tagName}[${attr.name}]`).toBe(false);
    }
  }
  // 3. Payload hiện nguyên văn như text (không bị diễn giải thành HTML).
  expect(container.textContent).toContain(payload);
  // 4. Không có mã nào chạy.
  expect(window.__xss).toBeUndefined();
}

afterEach(() => {
  delete window.__xss;
});

describe.each(PAYLOADS)('XSS payload %s', (payload) => {
  it('is rendered as plain text in Poster', () => {
    const { container } = render(withProviders(<Poster title={payload} hue={30} />));
    assertInert(container, payload);
    expect(container.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe(payload);
  });

  it('is rendered as plain text in MovieCard', () => {
    const movie: Movie = {
      id: 1,
      title: payload,
      synopsis: payload,
      genres: [payload],
      duration_minutes: 100,
      age_rating: 'T13',
      release_date: '2020-01-01',
      poster_hue: 10,
      score: 7,
      status: 'now_showing',
      poster_version: 0,
    };
    const { container } = render(withProviders(<MovieCard movie={movie} />));
    assertInert(container, payload);
    // href tới phim chỉ chứa id số, không chứa dữ liệu người dùng.
    expect(container.querySelector('a')?.getAttribute('href')).toBe('/movies/1');
  });

  it('is rendered as plain text in TicketCard', () => {
    const booking: Booking = {
      id: 1,
      status: 'paid',
      total_vnd: 100000,
      subtotal_vnd: 100000,
      discount_percent: 0,
      discount_vnd: 0,
      concessions_vnd: 55000,
      items: [{ combo_id: 1, name: payload, unit_price_vnd: 55000, quantity: 1 }],
      ticket_code: payload,
      seat_codes: [payload],
      expires_at: '2030-01-01T00:00:00Z',
      created_at: '2030-01-01T00:00:00Z',
      is_guest: true,
      checked_in_at: null,
      showtime: {
        id: 1,
        movie_id: 1,
        movie_title: payload,
        room_id: 1,
        room_name: payload,
        cinema_id: 1,
        cinema_name: payload,
        starts_at: '2030-01-01T10:00:00Z',
        price_vnd: 80000,
      },
    };
    const { container } = render(withProviders(<TicketCard booking={booking} />));
    assertInert(container, payload);
  });

  it('is rendered as plain text for the logged-in user name in Header', () => {
    const auth: AuthValue = {
      user: { id: 1, email: 'a@example.com', full_name: payload, role: 'user' },
      loading: false,
      login: async () => {
        throw new Error('unused');
      },
      register: async () => {
        throw new Error('unused');
      },
      logout: async () => undefined,
      setUser: () => undefined,
    };
    const { container } = render(
      withProviders(
        <AuthContext.Provider value={auth}>
          <Header />
        </AuthContext.Provider>,
      ),
    );
    assertInert(container, payload);
  });
});
