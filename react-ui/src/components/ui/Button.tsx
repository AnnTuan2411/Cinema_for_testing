import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

import './Button.css';

type Variant = 'primary' | 'ghost' | 'danger';

interface CommonProps {
  variant?: Variant;
  size?: 'md' | 'sm';
  children: ReactNode;
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>;
type LinkButtonProps = CommonProps & Omit<LinkProps, 'className'>;

function classes(variant: Variant, size: 'md' | 'sm'): string {
  return `btn btn--${variant} btn--${size}`;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={className ? `${classes(variant, size)} ${className}` : classes(variant, size)}
      {...rest}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  variant = 'primary',
  size = 'md',
  children,
  ...rest
}: LinkButtonProps) {
  return (
    <Link className={classes(variant, size)} {...rest}>
      {children}
    </Link>
  );
}
