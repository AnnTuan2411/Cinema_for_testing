import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { I18nProvider } from '@/i18n';

import { MovieFilters } from './MovieFilters';

const wrap = (ui: React.ReactElement) => render(<I18nProvider>{ui}</I18nProvider>);

describe('MovieFilters status tabs', () => {
  it('has only "Đang chiếu" and "Sắp chiếu" (no "Tất cả")', () => {
    wrap(<MovieFilters value={{ status: 'now_showing' }} onChange={() => undefined} />);
    const group = screen.getByRole('group', { name: 'Trạng thái' });
    const labels = Array.from(group.querySelectorAll('button')).map((b) => b.textContent);
    expect(labels).toEqual(['Đang chiếu', 'Sắp chiếu']);
    expect(screen.queryByRole('button', { name: 'Tất cả' })).toBeNull();
  });

  it('marks "Đang chiếu" as selected by default, even when no status is given', () => {
    wrap(<MovieFilters value={{}} onChange={() => undefined} />);
    expect(screen.getByRole('button', { name: 'Đang chiếu' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Sắp chiếu' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('switches to "Sắp chiếu" and keeps the other filters', () => {
    const onChange = vi.fn();
    wrap(<MovieFilters value={{ status: 'now_showing', q: 'abc' }} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sắp chiếu' }));
    expect(onChange).toHaveBeenCalledWith({ status: 'coming_soon', q: 'abc' });
  });

  it('never leaves the status empty: clicking the active tab keeps it selected', () => {
    const onChange = vi.fn();
    wrap(<MovieFilters value={{ status: 'now_showing' }} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Đang chiếu' }));
    expect(onChange).toHaveBeenCalledWith({ status: 'now_showing' });
  });
});
