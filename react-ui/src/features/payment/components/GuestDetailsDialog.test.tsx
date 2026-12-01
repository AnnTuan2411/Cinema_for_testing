import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { I18nProvider } from '@/i18n';

import { GuestDetailsDialog } from './GuestDetailsDialog';

function setup(overrides: Partial<Parameters<typeof GuestDetailsDialog>[0]> = {}) {
  const onSubmit = vi.fn();
  render(
    <I18nProvider>
      <GuestDetailsDialog
        open
        busy={false}
        error={null}
        onSubmit={onSubmit}
        onClose={vi.fn()}
        {...overrides}
      />
    </I18nProvider>,
  );
  const [email, pin, confirm] = [
    screen.getByLabelText('Email'),
    screen.getByLabelText('Mã PIN (6 số)'),
    screen.getByLabelText('Nhập lại mã PIN'),
  ];
  return {
    onSubmit,
    email,
    pin,
    confirm,
    submit: screen.getByRole('button', { name: /Thanh toán giả lập/ }),
  };
}

describe('GuestDetailsDialog (GST-004)', () => {
  it('only accepts digits in the PIN fields', () => {
    const { pin } = setup();
    fireEvent.change(pin, { target: { value: '12ab34cd56' } });
    expect(pin).toHaveValue('123456');
  });

  it('keeps submit disabled until email and both 6-digit PINs are filled', () => {
    const { email, pin, confirm, submit } = setup();
    expect(submit).toBeDisabled();
    fireEvent.change(email, { target: { value: 'a@example.com' } });
    fireEvent.change(pin, { target: { value: '123456' } });
    expect(submit).toBeDisabled();
    fireEvent.change(confirm, { target: { value: '123456' } });
    expect(submit).toBeEnabled();
  });

  it('rejects mismatching PINs without calling onSubmit', () => {
    const { onSubmit, email, pin, confirm, submit } = setup();
    fireEvent.change(email, { target: { value: 'a@example.com' } });
    fireEvent.change(pin, { target: { value: '123456' } });
    fireEvent.change(confirm, { target: { value: '654321' } });
    fireEvent.click(submit);
    expect(screen.getByRole('alert')).toHaveTextContent('Hai mã PIN không khớp.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits trimmed email and the PIN when valid', () => {
    const { onSubmit, email, pin, confirm, submit } = setup();
    fireEvent.change(email, { target: { value: '  khach@example.com ' } });
    fireEvent.change(pin, { target: { value: '482915' } });
    fireEvent.change(confirm, { target: { value: '482915' } });
    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith({ email: 'khach@example.com', pin: '482915' });
  });

  it('shows a server error as plain text', () => {
    setup({ error: '<img src=x onerror=alert(1)>' });
    expect(screen.getByRole('alert')).toHaveTextContent('<img src=x onerror=alert(1)>');
    expect(document.querySelector('img')).toBeNull();
  });
});
