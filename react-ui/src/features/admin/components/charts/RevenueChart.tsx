import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';

import { useI18n } from '@/i18n';
import { formatDayTab, formatVnd } from '@/lib/format';
import { useElementWidth } from '@/lib/useElementWidth';

import type { DailyPoint } from '../../types';
import { niceTicks } from './scale';
import './Charts.css';

const HEIGHT = 280;
const MARGIN = { top: 20, right: 20, bottom: 32, left: 52 };
const MIN_LABEL_GAP = 64;

interface RevenueChartProps {
  points: DailyPoint[];
}

/**
 * Doanh thu theo ngày: đường 2px + vùng tô ~10%, lưới hairline, nhãn ở điểm cuối,
 * crosshair + tooltip khi rê chuột/phím mũi tên, kèm bảng dữ liệu cho trình đọc màn hình.
 */
export function RevenueChart({ points }: RevenueChartProps) {
  const { t, locale } = useI18n();
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const tableId = useId();

  const n = points.length;
  const innerW = Math.max(width - MARGIN.left - MARGIN.right, 40);
  const innerH = HEIGHT - MARGIN.top - MARGIN.bottom;
  const maxValue = Math.max(...points.map((p) => p.revenue_vnd), 0);
  const ticks = niceTicks(maxValue, width < 420 ? 3 : 4);
  const yMax = ticks[ticks.length - 1] ?? 1;
  const stepX = n > 1 ? innerW / (n - 1) : innerW;
  const x = (i: number) => MARGIN.left + i * stepX;
  const y = (v: number) => MARGIN.top + innerH * (1 - v / yMax);

  const compact = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 });
  const labelEvery = Math.max(1, Math.ceil(MIN_LABEL_GAP / Math.max(stepX, 1)));
  const baseline = y(0);

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.revenue_vnd)}`).join(' ');
  const area = n > 0 ? `${line} L${x(n - 1)},${baseline} L${x(0)},${baseline} Z` : '';

  function indexFromPointer(event: PointerEvent<SVGRectElement>): number {
    const rect = event.currentTarget.getBoundingClientRect();
    const raw = Math.round((event.clientX - rect.left - MARGIN.left) / stepX);
    return Math.min(n - 1, Math.max(0, raw));
  }

  function onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    if (event.key === 'ArrowRight') setActive((i) => Math.min(n - 1, (i ?? -1) + 1));
    else if (event.key === 'ArrowLeft') setActive((i) => Math.max(0, (i ?? n) - 1));
    else if (event.key === 'Escape') setActive(null);
    else return;
    event.preventDefault();
  }

  const last = points[n - 1];
  const hovered = active !== null ? points[active] : undefined;
  const tooltipLeft = active !== null ? x(active) : 0;
  const flip = tooltipLeft > width * 0.6;

  return (
    <div className="chart" ref={ref}>
      <svg
        width={width}
        height={HEIGHT}
        role="group"
        aria-label={t('admin.chart.revenue')}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              className={tick === 0 ? 'chart__axis' : 'chart__grid'}
              x1={MARGIN.left}
              x2={width - MARGIN.right}
              y1={y(tick)}
              y2={y(tick)}
            />
            <text
              className="chart__tick"
              x={MARGIN.left - 10}
              y={y(tick)}
              textAnchor="end"
              dy="0.32em"
            >
              {compact.format(tick)}
            </text>
          </g>
        ))}

        {points.map((p, i) =>
          i % labelEvery === 0 || i === n - 1 ? (
            <text
              key={p.date}
              className="chart__tick"
              x={x(i)}
              y={HEIGHT - 8}
              textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}
            >
              {formatDayTab(p.date, locale).day}
            </text>
          ) : null,
        )}

        {n > 0 ? <path className="chart__area" d={area} /> : null}
        {n > 0 ? <path className="chart__line" d={line} /> : null}

        {last && active === null ? (
          <>
            <circle className="chart__dot" cx={x(n - 1)} cy={y(last.revenue_vnd)} r={4} />
            <text
              className="chart__value"
              x={x(n - 1)}
              y={y(last.revenue_vnd) - 12}
              textAnchor="end"
            >
              {formatVnd(last.revenue_vnd, locale)}
            </text>
          </>
        ) : null}

        {hovered && active !== null ? (
          <>
            <line
              className="chart__cross"
              x1={x(active)}
              x2={x(active)}
              y1={MARGIN.top}
              y2={baseline}
            />
            <circle className="chart__dot" cx={x(active)} cy={y(hovered.revenue_vnd)} r={4} />
          </>
        ) : null}

        {/* vùng bắt rê chuột rộng hơn nét vẽ (hit target) */}
        <rect
          x={MARGIN.left}
          y={MARGIN.top}
          width={innerW}
          height={innerH}
          fill="transparent"
          onPointerMove={(e) => setActive(indexFromPointer(e))}
          onPointerLeave={() => setActive(null)}
        />
      </svg>

      {hovered ? (
        <div
          className={`chart__tooltip${flip ? ' chart__tooltip--left' : ''}`}
          style={{ left: tooltipLeft, top: y(hovered.revenue_vnd) }}
          role="status"
        >
          <strong>{formatDayTab(hovered.date, locale).day}</strong>
          <span>{formatVnd(hovered.revenue_vnd, locale)}</span>
          <span className="chart__tooltip-sub">
            {t('admin.chart.ticketsCount', { n: hovered.tickets })}
          </span>
        </div>
      ) : null}

      <details className="chart__table">
        <summary>{t('admin.chart.tableView')}</summary>
        <table id={tableId}>
          <thead>
            <tr>
              <th>{t('admin.chart.date')}</th>
              <th>{t('admin.stats.revenue')}</th>
              <th>{t('admin.stats.tickets')}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.date}>
                <td>{formatDayTab(p.date, locale).day}</td>
                <td>{formatVnd(p.revenue_vnd, locale)}</td>
                <td>{p.tickets}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
