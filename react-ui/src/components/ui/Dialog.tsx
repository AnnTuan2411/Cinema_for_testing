import { useEffect, useId, useRef, type ReactNode } from 'react';

import { useI18n } from '@/i18n';

import './Dialog.css';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

/**
 * Popup dùng thẻ <dialog> gốc: tự khoá tiêu điểm, Esc để đóng, có nền mờ.
 * Nội dung chỉ được render khi mở nên form luôn bắt đầu sạch.
 */
export function Dialog({ open, onClose, title, children }: DialogProps) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      if (typeof el.showModal === 'function') el.showModal();
      else el.setAttribute('open', '');
    } else if (!open && el.open) {
      if (typeof el.close === 'function') el.close();
      else el.removeAttribute('open');
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // bấm vào nền mờ (chính thẻ dialog) thì đóng
        if (event.target === ref.current) onClose();
      }}
    >
      {open ? (
        <div className="dialog__panel" data-lenis-prevent>
          <div className="dialog__head">
            <h2 id={titleId}>{title}</h2>
            <button
              type="button"
              className="dialog__close"
              aria-label={t('dialog.close')}
              onClick={onClose}
            >
              ×
            </button>
          </div>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}
