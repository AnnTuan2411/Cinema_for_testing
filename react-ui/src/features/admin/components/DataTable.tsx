import { useDeferredValue, useId, useMemo, useState, type ReactNode } from 'react';

import { Icon, Select } from '@/components/ui';
import { useI18n } from '@/i18n';
import { normalizeSearch } from '@/lib/text';

import './DataTable.css';

export type SortDir = 'asc' | 'desc';
type SortValue = string | number | null;

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  /** Có hàm này thì cột sắp xếp được (ADM-013). Không có (ví dụ cột thao tác) thì không. */
  sortValue?: (row: T) => SortValue;
  className?: string;
}

export const PAGE_SIZES = [5, 10, 15, 20];
export const DEFAULT_PAGE_SIZE = 10;

interface DataTableProps<T> {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  /** Chuỗi để tìm kiếm của một dòng (ADM-012). Không có thì ẩn ô tìm kiếm. */
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  /** Nút bên trái ô tìm kiếm (thường là "Thêm mới"). */
  toolbar?: ReactNode;
  /** Nội dung giữa thanh công cụ và bảng (form thêm/sửa, thông báo lỗi). */
  beforeTable?: ReactNode;
  defaultSort?: { key: string; dir: SortDir };
  emptyText?: string;
  /** Tên bảng cho trình đọc màn hình. */
  label: string;
}

/** Danh sách số trang có dấu "…": 1 … 4 5 6 … 20 */
export function pageItems(current: number, count: number): (number | 'gap-l' | 'gap-r')[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const items: (number | 'gap-l' | 'gap-r')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(count - 1, current + 1);
  if (start > 2) items.push('gap-l');
  for (let p = start; p <= end; p++) items.push(p);
  if (end < count - 1) items.push('gap-r');
  items.push(count);
  return items;
}

function compare(a: SortValue, b: SortValue, dir: SortDir): number {
  if (a === b) return 0;
  if (a === null) return 1; // ô trống luôn xuống cuối, bất kể chiều sắp xếp
  if (b === null) return -1;
  const sign = dir === 'asc' ? 1 : -1;
  if (typeof a === 'number' && typeof b === 'number') return (a - b) * sign;
  return String(a).localeCompare(String(b), 'vi', { numeric: true, sensitivity: 'base' }) * sign;
}

/** Bảng admin: tìm kiếm + sắp xếp + phân trang, dùng chung cho Phim/Suất chiếu/Combo/Người dùng/Đặt vé. */
export function DataTable<T>({
  rows,
  columns,
  rowKey,
  searchText,
  searchPlaceholder,
  toolbar,
  beforeTable,
  defaultSort,
  emptyText,
  label,
}: DataTableProps<T>) {
  const { t } = useI18n();
  const searchId = useId();
  const [query, setQuery] = useState('');
  // Sắp xếp do người dùng chọn. null = đang ở MẶC ĐỊNH (defaultSort, hoặc thứ tự gốc nếu không có).
  const [userSort, setUserSort] = useState<{ key: string; dir: SortDir } | null>(null);
  const sort = userSort ?? defaultSort ?? null;
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [page, setPage] = useState(1);
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const q = normalizeSearch(deferredQuery.trim());
    if (!q || !searchText) return rows;
    return rows.filter((row) => normalizeSearch(searchText(row)).includes(q));
  }, [rows, deferredQuery, searchText]);

  const sorted = useMemo(() => {
    const column = sort ? columns.find((c) => c.key === sort.key) : undefined;
    const get = column?.sortValue;
    if (!sort || !get) return filtered;
    return [...filtered].sort((x, y) => compare(get(x), get(y), sort.dir));
  }, [filtered, sort, columns]);

  const total = sorted.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(page, pageCount); // xoá bớt dòng làm trang hiện tại vượt quá → lùi về trang cuối
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(total, current * pageSize);
  const visible = sorted.slice((current - 1) * pageSize, current * pageSize);

  /** ADM-013: bấm lần 1 → tăng dần, lần 2 → giảm dần, lần 3 → về mặc định. Đổi sang cột khác → bắt đầu lại từ tăng dần. */
  function cycleSort(key: string) {
    setUserSort((s) => {
      if (s?.key !== key) return { key, dir: 'asc' };
      return s.dir === 'asc' ? { key, dir: 'desc' } : null;
    });
    setPage(1);
  }

  return (
    <div className="dt">
      {/* Thanh công cụ: ô tìm kiếm LUÔN ở bên trái, nút Thêm mới (toolbar) ở bên phải ô tìm kiếm */}
      <div className="dt__bar">
        {searchText ? (
          <div className="dt__search">
            <span className="dt__search-icon">
              <Icon name="search" />
            </span>
            <label className="sr-only" htmlFor={searchId}>
              {searchPlaceholder ?? t('table.search')}
            </label>
            <input
              id={searchId}
              type="search"
              maxLength={100}
              placeholder={searchPlaceholder ?? t('table.search')}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
        ) : null}
        {toolbar}
      </div>

      {beforeTable}

      {rows.length === 0 ? (
        <p className="dt__empty">{emptyText ?? t('common.empty')}</p>
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table dt__table" aria-label={label}>
              <thead>
                <tr>
                  {columns.map((col) => {
                    const sortable = Boolean(col.sortValue);
                    // Mũi tên/aria-sort chỉ hiện cho sắp xếp do người dùng bấm; ở mặc định thì không cột nào sáng
                    const active = userSort?.key === col.key;
                    const dir = active ? userSort.dir : null;
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        className={col.className}
                        aria-sort={
                          dir
                            ? dir === 'asc'
                              ? 'ascending'
                              : 'descending'
                            : sortable
                              ? 'none'
                              : undefined
                        }
                      >
                        {sortable ? (
                          <button
                            type="button"
                            className={`dt__sort${active ? ' is-active' : ''}`}
                            onClick={() => cycleSort(col.key)}
                          >
                            <span>{col.header}</span>
                            <span className="dt__arrows" aria-hidden="true">
                              <span className={dir === 'asc' ? 'on' : ''}>▲</span>
                              <span className={dir === 'desc' ? 'on' : ''}>▼</span>
                            </span>
                          </button>
                        ) : (
                          col.header
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={rowKey(row)}>
                    {columns.map((col) => (
                      <td key={col.key} className={col.className}>
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {total === 0 ? <p className="dt__empty">{t('table.noResults')}</p> : null}
          </div>

          <div className="dt__footer">
            <p className="dt__range" aria-live="polite">
              {t('table.range', { from, to, total })}
            </p>
            <div className="dt__size">
              <span id={`${searchId}-size`}>{t('table.rowsPerPage')}</span>
              <div className="dt__size-select">
                <Select
                  aria-label={t('table.rowsPerPage')}
                  value={String(pageSize)}
                  onValueChange={(v) => {
                    setPageSize(Number(v));
                    setPage(1);
                  }}
                  options={PAGE_SIZES.map((n) => ({ value: String(n), label: String(n) }))}
                />
              </div>
            </div>
            <nav className="dt__pages" aria-label={t('table.pagination')}>
              <button
                type="button"
                disabled={current <= 1}
                onClick={() => setPage(current - 1)}
                aria-label={t('table.prev')}
              >
                ‹
              </button>
              {pageItems(current, pageCount).map((item) =>
                typeof item === 'number' ? (
                  <button
                    key={item}
                    type="button"
                    className={item === current ? 'is-current' : undefined}
                    aria-current={item === current ? 'page' : undefined}
                    aria-label={t('table.page', { n: item })}
                    onClick={() => setPage(item)}
                  >
                    {item}
                  </button>
                ) : (
                  <span key={item} className="dt__gap" aria-hidden="true">
                    …
                  </span>
                ),
              )}
              <button
                type="button"
                disabled={current >= pageCount}
                onClick={() => setPage(current + 1)}
                aria-label={t('table.next')}
              >
                ›
              </button>
            </nav>
          </div>
        </>
      )}
    </div>
  );
}
