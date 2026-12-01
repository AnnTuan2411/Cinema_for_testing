import type { ButtonHTMLAttributes } from 'react';

import { Icon, type IconName } from './Icon';

interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'aria-label'
> {
  icon: IconName;
  /** Bắt buộc: tên nút cho trình đọc màn hình và tooltip (nút không có chữ). */
  label: string;
  variant?: 'ghost' | 'danger';
}

/** Nút vuông chỉ có icon, ví dụ Sửa / Xoá trong bảng. */
export function IconButton({ icon, label, variant = 'ghost', ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={`btn btn--${variant} btn--sm btn--icon`}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  );
}
