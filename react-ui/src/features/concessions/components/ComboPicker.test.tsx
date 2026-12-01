import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { I18nProvider } from '@/i18n';

import type { Combo } from '../types';
import { ComboPicker, type ComboQuantities } from './ComboPicker';

const COMBOS: Combo[] = [
  {
    id: 1,
    name: 'Combo Đôi',
    description: '1 bắp + 2 nước',
    price_vnd: 129000,
    kind: 'combo',
    hue: 18,
    is_active: true,
    sort_order: 0,
    image_version: 0,
  },
  {
    id: 2,
    name: '<img src=x onerror="window.__xss=1">',
    description: '<b>x</b>',
    price_vnd: 35000,
    kind: 'drink',
    hue: 200,
    is_active: true,
    sort_order: 1,
    image_version: 3,
  },
];

afterEach(() => vi.restoreAllMocks());

function Harness({ onState }: { onState: (q: ComboQuantities) => void }) {
  const [q, setQ] = useState<ComboQuantities>({});
  return (
    <ComboPicker
      quantities={q}
      onChange={(next) => {
        setQ(next);
        onState(next);
      }}
    />
  );
}

function setup(onState = vi.fn()) {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(COMBOS), { status: 200 }),
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(
    <QueryClientProvider client={client}>
      <I18nProvider>
        <Harness onState={onState} />
      </I18nProvider>
    </QueryClientProvider>,
  );
  return { onState, ...view };
}

describe('ComboPicker (CON-002)', () => {
  it('lists combos with prices and steppers', async () => {
    setup();
    expect(await screen.findByText('Combo Đôi')).toBeInTheDocument();
    expect(screen.getByText(/129\.000/)).toBeInTheDocument();
    expect(screen.getAllByRole('group')).toHaveLength(2);
  });

  it('increments, decrements and drops a combo at zero; caps at 10', async () => {
    const { onState } = setup();
    await screen.findByText('Combo Đôi');
    const plus = screen.getByRole('button', { name: 'Tăng số lượng Combo Đôi' });
    const minus = screen.getByRole('button', { name: 'Giảm số lượng Combo Đôi' });
    expect(minus).toBeDisabled();
    await userEvent.click(plus);
    await userEvent.click(plus);
    expect(onState).toHaveBeenLastCalledWith({ 1: 2 });
    await userEvent.click(minus);
    expect(onState).toHaveBeenLastCalledWith({ 1: 1 });
    await userEvent.click(minus);
    expect(onState).toHaveBeenLastCalledWith({}); // về 0 thì bỏ khỏi đơn
    for (let i = 0; i < 12; i++) await userEvent.click(plus);
    expect(onState).toHaveBeenLastCalledWith({ 1: 10 });
    expect(plus).toBeDisabled();
  });

  it('renders combo name and description as plain text', async () => {
    const { container } = setup();
    await screen.findByText('Combo Đôi');
    // chỉ có đúng một <img>: ảnh combo thật (image_version=3), không phải thẻ do tên combo tạo ra
    const images = container.querySelectorAll('img');
    expect(images).toHaveLength(1);
    expect(images[0]).toHaveAttribute('src', '/api/v1/concessions/2/image?v=3');
    for (const el of Array.from(container.querySelectorAll('*'))) {
      for (const attr of Array.from(el.attributes)) expect(attr.name.startsWith('on')).toBe(false);
    }
    expect(container.querySelector('b')).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror="window.__xss=1">');
  });
});
