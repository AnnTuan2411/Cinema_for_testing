/** Tiện ích thang đo thuần (không DOM) cho biểu đồ. */

/** Bước chia "đẹp" (1, 2, 2.5, 5 × 10^n) sao cho ≥ raw. */
export function niceStep(raw: number): number {
  if (raw <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 2.5, 5, 10]) {
    if (m * pow >= raw) return m * pow;
  }
  return 10 * pow;
}

/** Các mốc trục Y: 0, step, 2·step… phủ tới max (khoảng `target` mốc). */
export function niceTicks(max: number, target = 4): number[] {
  const step = niceStep(Math.max(max, 1) / target);
  const top = Math.ceil(Math.max(max, 1) / step) * step;
  const ticks: number[] = [];
  for (let v = 0; v <= top + step / 1000; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}
