import Link from 'next/link';
import clsx from 'clsx';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

const BASE =
  'cie-press inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap select-none ' +
  'disabled:pointer-events-none disabled:opacity-50';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent text-on-accent shadow-sm hover:shadow-md hover:brightness-[1.06]',
  secondary: 'bg-secondary text-on-accent shadow-sm hover:shadow-md hover:brightness-[1.06]',
  outline: 'border border-line-strong bg-surface text-text hover:border-accent hover:text-accent-ink',
  ghost: 'text-muted hover:bg-surface-2 hover:text-text',
};

/** `md` and up are at least 44px tall: the touch-target floor. */
const SIZES: Record<Size, string> = {
  sm: 'min-h-9 px-3 text-sm',
  md: 'min-h-11 px-4 text-[0.95rem]',
  lg: 'min-h-13 px-6 text-base',
};

interface Common {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconEnd?: IconName;
  className?: string;
  children?: ReactNode;
}

const classes = (variant: Variant, size: Size, className?: string) => clsx(BASE, VARIANTS[variant], SIZES[size], className);
const iconSize = (size: Size) => (size === 'lg' ? 20 : 18);

export function Button({ variant = 'primary', size = 'md', icon, iconEnd, className, children, type = 'button', ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes(variant, size, className)} {...rest}>
      {icon ? <Icon name={icon} size={iconSize(size)} /> : null}
      {children}
      {iconEnd ? <Icon name={iconEnd} size={iconSize(size)} /> : null}
    </button>
  );
}

export function ButtonLink({ href, variant = 'primary', size = 'md', icon, iconEnd, className, children }: Common & { href: string }) {
  return (
    <Link href={href} className={classes(variant, size, className)}>
      {icon ? <Icon name={icon} size={iconSize(size)} /> : null}
      {children}
      {iconEnd ? <Icon name={iconEnd} size={iconSize(size)} /> : null}
    </Link>
  );
}
