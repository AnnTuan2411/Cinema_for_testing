import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { I18nProvider } from '@/i18n';

import type { DailyPoint, MoviePoint } from '../../types';
import { RevenueChart } from './RevenueChart';
import { niceTicks } from './scale';
import { TopMoviesChart } from './TopMoviesChart';

const wrap = (ui: React.ReactElement) => render(<I18nProvider>{ui}</I18nProvider>);

const days: DailyPoint[] = Array.from({ length: 14 }, (_, i) => ({
  date: `2026-11-${String(i + 12).padStart(2, '0')}`,
  revenue_vnd: i === 13 ? 235000 : i * 10000,
  tickets: i,
}));

describe('niceTicks', () => {
  it('starts at 0 and covers the max with clean steps', () => {
    const ticks = niceTicks(235000);
    expect(ticks[0]).toBe(0);
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(235000);
    expect(ticks.length).toBeLessThanOrEqual(7);
  });
  it('handles all-zero data', () => {
    expect(niceTicks(0).length).toBeGreaterThan(1);
  });
});

describe('RevenueChart', () => {
  it('draws a line + area and labels the last point', () => {
    const { container } = wrap(<RevenueChart points={days} />);
    expect(container.querySelector('path.chart__line')).not.toBeNull();
    expect(container.querySelector('path.chart__area')).not.toBeNull();
    expect(container.querySelector('.chart__value')?.textContent).toContain('235.000');
  });

  it('offers a table view with one row per day', () => {
    wrap(<RevenueChart points={days} />);
    expect(screen.getAllByRole('row')).toHaveLength(15); // 14 ngày + tiêu đề
  });

  it('shows a tooltip for the focused point via arrow keys and hides on Escape', () => {
    const { container } = wrap(<RevenueChart points={days} />);
    const svg = container.querySelector('svg')!;
    fireEvent.keyDown(svg, { key: 'ArrowLeft' });
    const tooltip = screen.getByRole('status');
    expect(tooltip).toHaveTextContent('235.000'); // phím ← từ trạng thái trống nhảy tới điểm cuối
    expect(tooltip).toHaveTextContent('13 vé');
    fireEvent.keyDown(svg, { key: 'Escape' });
    expect(screen.queryByRole('status')).toBeNull();
  });
});

describe('TopMoviesChart', () => {
  it('renders movie titles as plain text (no markup injection)', () => {
    const payload = '<img src=x onerror="window.__xss=1">Phim';
    const movies: MoviePoint[] = [
      { movie_id: 1, title: payload, tickets: 5, revenue_vnd: 400000 },
      { movie_id: 2, title: 'B', tickets: 2, revenue_vnd: 100000 },
    ];
    const { container } = wrap(<TopMoviesChart movies={movies} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain(payload);
    const bars = container.querySelectorAll<HTMLElement>('.topmovies__bar');
    expect(bars[0]?.style.width).toBe('100%');
    expect(bars[1]?.style.width).toBe('40%');
  });
});
