import Link from 'next/link';
import clsx from 'clsx';
import type { HTMLAttributes, ReactNode } from 'react';

const SURFACE = 'rounded-lg border border-line bg-surface';

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx(SURFACE, 'p-5', className)} {...rest}>
      {children}
    </div>
  );
}

/** A whole-card link. The visible heading inside it is the link's accessible name. */
export function CardLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={clsx(SURFACE, 'cie-press block p-5 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md', className)}
    >
      {children}
    </Link>
  );
}
