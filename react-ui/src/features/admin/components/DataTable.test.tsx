import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { useScrollToElement } from '@/components/ui';
import { I18nProvider } from '@/i18n';
import { normalizeSearch } from '@/lib/text';

import { AdminLayout } from './AdminLayout';
import { DataTable, pageItems, type Column } from './DataTable';

interface Row {
  id: number;
  name: string;
  price: number | null;
}

const NAMES = ['Đêm Không Ngủ', 'Hành Tinh Cuối', 'Mùa Hoa Cải', 'Biển Xanh Mơ', 'Tốc Độ Ngầm'];
function makeRows(n: number): Row[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    name: `${NAMES[i % NAMES.length]} ${i + 1}`,
    price: i % 7 === 0 ? null : (i % 9) * 1000 + 500,
  }));
}

const columns: Column<Row>[] = [
  { key: 'name', header: 'Tên', sortValue: (r) => r.name, render: (r) => r.name },
  { key: 'price', header: 'Giá', sortValue: (r) => r.price, render: (r) => String(r.price ?? '—') },
  { key: 'actions', header: '', render: () => <button type="button">Sửa</button> },
];

function setup(rows: Row[] = makeRows(37), defaultSort?: { key: string; dir: 'asc' | 'desc' }) {
  const ui = (r: Row[]) => (
    <I18nProvider>
      <DataTable
        label="Bảng thử"
        rows={r}
        columns={columns}
        defaultSort={defaultSort}
        rowKey={(x) => x.id}
        searchText={(x) => x.name}
        searchPlaceholder="Tìm tên…"
        toolbar={<button type="button">Thêm mới</button>}
      />
    </I18nProvider>
  );
  const view = render(ui(rows));
  return { ...view, rerenderRows: (r: Row[]) => view.rerender(ui(r)) };
}

const bodyRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);
const firstNames = () => bodyRows().map((r) => within(r).getAllByRole('cell')[0]?.textContent);

describe('DataTable pagination (ADM-011)', () => {
  it('shows 10 rows per page by default with the range and page count', () => {
    setup();
    expect(bodyRows()).toHaveLength(10);
    expect(screen.getByText('Hiển thị 1–10 / 37')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trang 4' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trang trước' })).toBeDisabled();
  });

  it('offers 5 / 10 / 15 / 20 rows per page and goes back to page 1 when it changes', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Trang sau' }));
    expect(screen.getByText('Hiển thị 11–20 / 37')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('combobox', { name: 'Số dòng mỗi trang' }));
    const options = await screen.findAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual(['5', '10', '15', '20']);
    await userEvent.click(screen.getByRole('option', { name: '15' }));
    expect(bodyRows()).toHaveLength(15);
    expect(screen.getByText('Hiển thị 1–15 / 37')).toBeInTheDocument();
  });

  it('walks through pages and disables Next on the last page', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Trang 4' }));
    expect(bodyRows()).toHaveLength(7); // 37 = 10 + 10 + 10 + 7
    expect(screen.getByText('Hiển thị 31–37 / 37')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trang sau' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Trang 4' })).toHaveAttribute('aria-current', 'page');
  });

  it('steps back to the last page when rows disappear (e.g. after a delete)', async () => {
    const { rerenderRows } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Trang 4' }));
    rerenderRows(makeRows(25));
    expect(screen.getByText('Hiển thị 21–25 / 25')).toBeInTheDocument();
  });

  it('builds a compact page list with gaps', () => {
    expect(pageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageItems(1, 20)).toEqual([1, 2, 'gap-r', 20]);
    expect(pageItems(10, 20)).toEqual([1, 'gap-l', 9, 10, 11, 'gap-r', 20]);
    expect(pageItems(20, 20)).toEqual([1, 'gap-l', 19, 20]);
  });
});

describe('DataTable search (ADM-012)', () => {
  it('always puts the search box on the LEFT of the Add button, in the same toolbar', () => {
    setup();
    const add = screen.getByRole('button', { name: 'Thêm mới' });
    const search = screen.getByRole('searchbox');
    // ô tìm kiếm đứng trước (bên trái) nút Thêm mới trong cùng một thanh công cụ
    expect(search.compareDocumentPosition(add) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(search.closest('.dt__bar')).toBe(add.closest('.dt__bar'));
    expect(search.closest('.dt__search')?.nextElementSibling).toBe(add);
  });

  it('ignores case and Vietnamese diacritics, and resets to page 1', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Trang sau' }));
    await userEvent.type(screen.getByRole('searchbox'), 'dem khong');
    await waitFor(() => expect(screen.getByText(/Hiển thị 1–8 \/ 8/)).toBeInTheDocument());
    expect(firstNames().every((n) => n?.startsWith('Đêm Không Ngủ'))).toBe(true);
  });

  it('shows a message when nothing matches', async () => {
    setup();
    await userEvent.type(screen.getByRole('searchbox'), 'khong-co-gi-ca');
    expect(await screen.findByText('Không có kết quả phù hợp.')).toBeInTheDocument();
    expect(screen.getByText('Hiển thị 0–0 / 0')).toBeInTheDocument();
  });

  it('normalizes text for searching', () => {
    expect(normalizeSearch('Đêm Không Ngủ')).toBe('dem khong ngu');
    expect(normalizeSearch('ĐẶT VÉ')).toBe('dat ve');
  });
});

describe('DataTable sort cycle: 1st click ascending, 2nd descending, 3rd back to default', () => {
  const header = () => screen.getByRole('columnheader', { name: /Tên/ });
  const click = () => userEvent.click(within(header()).getByRole('button'));

  it('returns to the original order on the 3rd click and shows no arrow in the default state', async () => {
    setup(makeRows(5));
    const original = firstNames();
    expect(header()).toHaveAttribute('aria-sort', 'none');

    await click();
    expect(header()).toHaveAttribute('aria-sort', 'ascending');
    expect(firstNames()).not.toEqual(original); // đã sắp xếp tăng dần
    await click();
    expect(header()).toHaveAttribute('aria-sort', 'descending');
    await click();
    expect(header()).toHaveAttribute('aria-sort', 'none'); // lần 3: mặc định
    expect(firstNames()).toEqual(original);
    expect(header().querySelector('.on')).toBeNull(); // không mũi tên nào sáng
    await click(); // lần 4: bắt đầu vòng mới từ tăng dần
    expect(header()).toHaveAttribute('aria-sort', 'ascending');
  });

  it('goes back to the table DEFAULT sort (not to unsorted) on the 3rd click', async () => {
    // mặc định: giá giảm dần, thứ tự khác hẳn thứ tự gốc và khác sắp xếp theo tên
    setup(makeRows(8), { key: 'price', dir: 'desc' });
    const byDefault = firstNames();
    await click();
    await click();
    expect(firstNames()).not.toEqual(byDefault);
    await click();
    expect(firstNames()).toEqual(byDefault);
  });

  it('starts from ascending again when another column is clicked', async () => {
    setup(makeRows(5));
    await click();
    await click(); // cột Tên đang giảm dần
    await userEvent.click(
      within(screen.getByRole('columnheader', { name: /Giá/ })).getByRole('button'),
    );
    expect(screen.getByRole('columnheader', { name: /Giá/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(header()).toHaveAttribute('aria-sort', 'none');
  });
});

describe('Leaving an admin section resets its table to the default', () => {
  function Page() {
    return (
      <DataTable
        label="Bảng"
        rows={makeRows(5)}
        columns={columns}
        rowKey={(x) => x.id}
        searchText={(x) => x.name}
      />
    );
  }

  it('remounts the table (sort, search, page) when the admin sub-route changes', async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <I18nProvider>
          <MemoryRouter initialEntries={['/admin/movies']}>
            <Routes>
              <Route path="/admin" element={<AdminLayout />}>
                {/* cùng một component ở hai đường dẫn: nếu không có key theo pathname thì state sẽ bị giữ lại */}
                <Route path="movies" element={<Page />} />
                <Route path="combos" element={<Page />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </I18nProvider>
      </QueryClientProvider>,
    );
    const original = firstNames();
    await userEvent.click(
      within(screen.getByRole('columnheader', { name: /Tên/ })).getByRole('button'),
    );
    await userEvent.type(screen.getByRole('searchbox'), 'mua');
    expect(screen.getByRole('columnheader', { name: /Tên/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );

    await userEvent.click(screen.getByRole('link', { name: 'Combo' })); // rời sang phần khác
    expect(screen.getByRole('columnheader', { name: /Tên/ })).toHaveAttribute('aria-sort', 'none');
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(firstNames()).toEqual(original);
  });
});

describe('DataTable sorting (ADM-013)', () => {
  it('sorts a text column ascending then descending and exposes aria-sort', async () => {
    setup(makeRows(5));
    const header = screen.getByRole('columnheader', { name: /Tên/ });
    expect(header).toHaveAttribute('aria-sort', 'none');
    await userEvent.click(within(header).getByRole('button'));
    expect(header).toHaveAttribute('aria-sort', 'ascending');
    const asc = firstNames();
    expect(asc).toEqual(
      [...asc].sort((a, b) => a!.localeCompare(b!, 'vi', { numeric: true, sensitivity: 'base' })),
    );
    await userEvent.click(within(header).getByRole('button'));
    expect(header).toHaveAttribute('aria-sort', 'descending');
    expect(firstNames()).toEqual([...asc].reverse());
  });

  it('sorts numbers numerically (not as text) and keeps empty cells last in both directions', async () => {
    setup(makeRows(20));
    const header = screen.getByRole('columnheader', { name: /Giá/ });
    await userEvent.click(within(header).getByRole('button'));
    const prices = () => bodyRows().map((r) => within(r).getAllByRole('cell')[1]?.textContent);
    const asc = prices()
      .filter((p) => p !== '—')
      .map(Number);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    await userEvent.click(within(header).getByRole('button'));
    const desc = prices()
      .filter((p) => p !== '—')
      .map(Number);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
    // ô trống xuống cuối TOÀN BẢNG kể cả khi giảm dần: 3 ô trống nằm ở cuối trang 2
    expect(prices()).not.toContain('—');
    await userEvent.click(screen.getByRole('button', { name: 'Trang 2' }));
    expect(prices().slice(-3)).toEqual(['—', '—', '—']);
  });

  it('does not make the actions column sortable', () => {
    setup();
    const headers = screen.getAllByRole('columnheader');
    expect(within(headers[2]!).queryByRole('button')).toBeNull();
  });

  it('returns to page 1 when the sort changes', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Trang sau' }));
    await userEvent.click(
      within(screen.getByRole('columnheader', { name: /Tên/ })).getByRole('button'),
    );
    expect(screen.getByText('Hiển thị 1–10 / 37')).toBeInTheDocument();
  });
});

describe('useScrollToElement (ADM-014)', () => {
  function Harness() {
    const [key, setKey] = useState<number | null>(null);
    const ref = useScrollToElement<HTMLDivElement>(key);
    return (
      <div>
        <button type="button" onClick={() => setKey((k) => (k ?? 0) + 1)}>
          Sửa
        </button>
        {key !== null ? (
          <div ref={ref}>
            <input aria-label="Ô đầu tiên" />
          </div>
        ) : null}
      </div>
    );
  }

  it('scrolls to the form and focuses its first field when opened — every time, even for the same row', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    render(
      <I18nProvider>
        <Harness />
      </I18nProvider>,
    );
    expect(scrollTo).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Sửa' }));
    await waitFor(() => expect(scrollTo).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByLabelText('Ô đầu tiên')).toHaveFocus());
    await userEvent.click(screen.getByRole('button', { name: 'Sửa' }));
    await waitFor(() => expect(scrollTo).toHaveBeenCalledTimes(2));
    scrollTo.mockRestore();
  });
});
