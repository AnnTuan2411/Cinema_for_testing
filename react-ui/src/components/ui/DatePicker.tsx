import * as Popover from '@radix-ui/react-popover';
import { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { enUS, vi } from 'react-day-picker/locale';
import 'react-day-picker/style.css';

import { useI18n } from '@/i18n';

import './DatePicker.css';

interface DatePickerProps {
  id?: string;
  /** 'YYYY-MM-DD' hoặc '' (chưa chọn). */
  value: string;
  onChange: (value: string) => void;
  /** Giới hạn 'YYYY-MM-DD' (tuỳ chọn). */
  min?: string;
  max?: string;
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
}

function parse(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return undefined;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function format(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
}

/** Chọn ngày (UI-011): popover + lịch, chọn tháng/năm bằng dropdown, theo ngôn ngữ giao diện. */
export function DatePicker({
  id,
  value,
  onChange,
  min,
  max,
  placeholder,
  clearable = false,
  disabled,
}: DatePickerProps) {
  const { t, lang, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const selected = parse(value);
  const minDate = min ? parse(min) : undefined;
  const maxDate = max ? parse(max) : undefined;
  const today = new Date();

  const label = selected
    ? new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(
        selected,
      )
    : (placeholder ?? t('datepicker.placeholder'));

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          id={id}
          type="button"
          className="datepicker__trigger"
          disabled={disabled}
          data-empty={selected ? undefined : ''}
        >
          <span>{label}</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect
              x="2"
              y="3.2"
              width="12"
              height="10.6"
              rx="2"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path
              d="M2 6.6h12M5.2 1.8v2.6M10.8 1.8v2.6"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="datepicker__content"
          sideOffset={6}
          align="start"
          data-lenis-prevent
        >
          <DayPicker
            mode="single"
            captionLayout="dropdown"
            locale={lang === 'vi' ? vi : enUS}
            weekStartsOn={1}
            selected={selected}
            defaultMonth={selected ?? maxDate ?? today}
            startMonth={minDate ?? new Date(1900, 0)}
            endMonth={maxDate ?? new Date(today.getFullYear() + 5, 11)}
            disabled={[
              ...(minDate ? [{ before: minDate }] : []),
              ...(maxDate ? [{ after: maxDate }] : []),
            ]}
            onSelect={(date) => {
              if (date) {
                onChange(format(date));
                setOpen(false);
              }
            }}
          />
          {clearable && selected ? (
            <button
              type="button"
              className="datepicker__clear"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
            >
              {t('datepicker.clear')}
            </button>
          ) : null}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
