import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { I18nProvider } from '@/i18n';

import { Avatar } from './Avatar';
import { DatePicker } from './DatePicker';
import { Select } from './Select';

const wrap = (ui: React.ReactElement) => render(<I18nProvider>{ui}</I18nProvider>);

function Controlled({ onChange }: { onChange?: (v: string) => void }) {
  const [value, setValue] = useState('');
  return (
    <Select
      aria-label="Thể loại"
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
      options={[
        { value: '', label: 'Tất cả' },
        { value: 'action', label: 'Hành động' },
        { value: 'drama', label: 'Chính kịch' },
      ]}
    />
  );
}

describe('Select (UI-010)', () => {
  it('shows the empty-value option as selected and lets the user pick another by keyboard/pointer', async () => {
    const onChange = vi.fn();
    wrap(<Controlled onChange={onChange} />);
    const trigger = screen.getByRole('combobox', { name: 'Thể loại' });
    expect(trigger).toHaveTextContent('Tất cả');
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: 'Chính kịch' }));
    expect(onChange).toHaveBeenCalledWith('drama');
    expect(trigger).toHaveTextContent('Chính kịch');
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: 'Tất cả' }));
    expect(onChange).toHaveBeenLastCalledWith('');
  });

  it('is fully keyboard operable: open, navigate, type-ahead, choose, escape', async () => {
    const onChange = vi.fn();
    wrap(<Controlled onChange={onChange} />);
    const trigger = screen.getByRole('combobox', { name: 'Thể loại' });
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const list = await screen.findByRole('listbox');
    expect(list).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}'); // Tất cả -> Hành động -> Chính kịch
    expect(onChange).toHaveBeenLastCalledWith('drama');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.keyboard('{ArrowDown}');
    await screen.findByRole('listbox');
    await userEvent.keyboard('h'); // gõ chữ nhảy tới "Hành động"
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('action');

    await userEvent.keyboard('{ArrowDown}');
    await screen.findByRole('listbox');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onChange).toHaveBeenCalledTimes(2); // Esc không đổi giá trị
  });

  it('marks the selected option for assistive tech', async () => {
    wrap(<Controlled />);
    await userEvent.click(screen.getByRole('combobox'));
    const options = await screen.findAllByRole('option');
    expect(options.map((o) => o.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
  });

  it('renders option labels as plain text', async () => {
    const payload = '<img src=x onerror="window.__xss=1">';
    wrap(
      <Select
        aria-label="x"
        value="a"
        onValueChange={() => undefined}
        options={[{ value: 'a', label: payload }]}
      />,
    );
    expect(screen.getByRole('combobox')).toHaveTextContent(payload);
    expect(document.querySelector('img')).toBeNull();
  });
});

describe('DatePicker (UI-011)', () => {
  it('shows the formatted value, opens a calendar and picks a day', async () => {
    const onChange = vi.fn();
    wrap(<DatePicker value="2000-03-15" onChange={onChange} max="2026-11-25" />);
    const trigger = screen.getByRole('button', { name: /15\/03\/2000/ });
    await userEvent.click(trigger);
    // lịch mở ở tháng 3/2000; chọn ngày 20
    await screen.findByRole('grid');
    const day = screen.getAllByRole('button').find((b) => b.textContent === '20');
    await userEvent.click(day!);
    expect(onChange).toHaveBeenCalledWith('2000-03-20');
  });

  it('shows the placeholder and offers Clear only when clearable and has a value', async () => {
    const onChange = vi.fn();
    const { rerender } = wrap(<DatePicker value="" onChange={onChange} clearable />);
    expect(screen.getByRole('button')).toHaveTextContent('Chọn ngày');
    rerender(
      <I18nProvider>
        <DatePicker value="2001-02-03" onChange={onChange} clearable />
      </I18nProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: /03\/02\/2001/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Xoá ngày' }));
    expect(onChange).toHaveBeenCalledWith('');
  });
});

describe('Avatar (UI-012)', () => {
  it('falls back to the first letter when there is no image', () => {
    const { container } = wrap(<Avatar name="Lê Thị Hoa" />);
    expect(screen.getByRole('img', { name: 'Lê Thị Hoa' })).toBeInTheDocument();
    expect(container.querySelector('.avatar__initial')?.textContent).toBe('L');
    expect(container.querySelector('img')).toBeNull();
  });

  it('uses a stable colour per name', () => {
    const a = wrap(<Avatar name="Nguyễn A" />).container.querySelector<HTMLElement>('.avatar')!;
    const b = wrap(<Avatar name="Nguyễn A" />).container.querySelector<HTMLElement>('.avatar')!;
    expect(a.style.getPropertyValue('--avatar-hue')).toBe(b.style.getPropertyValue('--avatar-hue'));
  });

  it('shows the image, and falls back to the initial if it fails to load', () => {
    const { container } = wrap(<Avatar name="Bình" src="/api/v1/profile/avatar?v=2" />);
    const img = container.querySelector('img')!;
    expect(img).toHaveAttribute('src', '/api/v1/profile/avatar?v=2');
    fireEvent.error(img);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.avatar__initial')?.textContent).toBe('B');
  });

  it('renders the name as plain text', () => {
    const payload = '<script>window.__xss=1</script>';
    const { container } = wrap(<Avatar name={payload} />);
    expect(container.querySelector('script')).toBeNull();
    expect(screen.getByRole('img')).toHaveAttribute('aria-label', payload);
  });
});
