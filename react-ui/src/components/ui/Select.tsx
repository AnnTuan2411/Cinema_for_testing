import * as Popover from '@radix-ui/react-popover';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import './Select.css';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  'aria-label'?: string;
}

/**
 * Dropdown tuỳ biến (UI-010) theo mẫu ARIA "select-only combobox".
 * Dựng trên Popover không-modal của Radix: KHÔNG chèn thẻ <style> nội tuyến (Radix Select làm vậy
 * để khoá cuộn/ẩn thanh cuộn nên bị CSP `style-src 'self'` chặn).
 * Bàn phím: ↑ ↓ Home End Enter Space Esc Tab, gõ chữ để nhảy tới mục.
 */
export function Select({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  disabled,
  'aria-label': ariaLabel,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const listId = useId();

  const selectedIndex = options.findIndex((o) => o.value === value);
  const current = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useEffect(() => {
    if (open) setActive(Math.max(0, selectedIndex));
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  function choose(index: number) {
    const option = options[index];
    if (option) onValueChange(option.value);
    setOpen(false);
  }

  function jumpByTyping(char: string) {
    const now = Date.now();
    typed.current.text = now - typed.current.at > 600 ? char : typed.current.text + char;
    typed.current.at = now;
    const query = typed.current.text.toLowerCase();
    const from = typed.current.text.length === 1 ? active + 1 : active;
    const ordered = [...options.keys()].map((i) => (i + from) % options.length);
    const hit = ordered.find((i) => options[i]?.label.toLowerCase().startsWith(query));
    if (hit !== undefined) setActive(hit);
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      setOpen(true);
    }
  }

  function onListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = options.length - 1;
    switch (event.key) {
      case 'ArrowDown':
        setActive((i) => Math.min(last, i + 1));
        break;
      case 'ArrowUp':
        setActive((i) => Math.max(0, i - 1));
        break;
      case 'Home':
        setActive(0);
        break;
      case 'End':
        setActive(last);
        break;
      case 'Enter':
      case ' ':
        choose(active);
        break;
      case 'Tab':
        setOpen(false);
        return;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) jumpByTyping(event.key);
        return;
    }
    event.preventDefault();
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-label={ariaLabel}
          disabled={disabled}
          className="select__trigger"
          data-placeholder={current ? undefined : ''}
          onKeyDown={onTriggerKeyDown}
        >
          <span className="select__value">{current ? current.label : (placeholder ?? '')}</span>
          <svg
            className="select__chevron"
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 5.5 7 9.5 11 5.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="select__content"
          sideOffset={6}
          align="start"
          collisionPadding={12}
          data-lenis-prevent
          onOpenAutoFocus={(event) => {
            event.preventDefault(); // đưa tiêu điểm vào danh sách thay vì nút đầu tiên
            listRef.current?.focus();
          }}
        >
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-label={ariaLabel}
            aria-activedescendant={`${listId}-${active}`}
            className="select__list"
            onKeyDown={onListKeyDown}
          >
            {options.map((option, index) => (
              <div
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={option.value === value}
                data-index={index}
                data-active={index === active ? '' : undefined}
                className="select__item"
                onPointerMove={() => setActive(index)}
                onClick={() => choose(index)}
              >
                <span>{option.label}</span>
                {option.value === value ? (
                  <svg
                    className="select__check"
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m3 7.5 2.8 2.8L11 4.6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </div>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
