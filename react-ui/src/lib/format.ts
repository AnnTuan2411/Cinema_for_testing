export const VN_TIMEZONE = 'Asia/Ho_Chi_Minh';

export type Locale = 'vi-VN' | 'en-US';

export function formatVnd(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: VN_TIMEZONE,
  }).format(new Date(iso));
}

export function formatDateTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: VN_TIMEZONE,
  }).format(new Date(iso));
}

export function formatDate(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(`${isoDate}T00:00:00`));
}

/** ISO -> giá trị cho <input type="datetime-local"> theo giờ Việt Nam (YYYY-MM-DDTHH:mm). */
export function toVnLocalInput(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: VN_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

/** Giá trị datetime-local (giờ Việt Nam) -> ISO có offset +07:00. */
export function fromVnLocalInput(value: string): string {
  return new Date(`${value}:00+07:00`).toISOString();
}

/** Khoá ngày theo giờ Việt Nam: YYYY-MM-DD. */
export function vnDateKey(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: VN_TIMEZONE }).format(new Date(iso));
}

export function formatDayTab(dateKey: string, locale: Locale): { weekday: string; day: string } {
  const date = new Date(`${dateKey}T12:00:00+07:00`);
  return {
    weekday: new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: VN_TIMEZONE }).format(
      date,
    ),
    day: new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      timeZone: VN_TIMEZONE,
    }).format(date),
  };
}
