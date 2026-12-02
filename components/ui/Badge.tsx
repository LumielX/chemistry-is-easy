import clsx from 'clsx';
import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

type Tone = 'neutral' | 'accent' | 'ok' | 'bad' | 'warn' | 'info';

const TONES: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-muted border-line',
  accent: 'bg-accent-soft text-accent-ink border-transparent',
  ok: 'bg-ok-soft text-ok-ink border-transparent',
  bad: 'bg-bad-soft text-bad-ink border-transparent',
  warn: 'bg-warn-soft text-warn-ink border-transparent',
  info: 'bg-info-soft text-info-ink border-transparent',
};

/** Small label. Tones always come with words (and an icon for status), never colour alone. */
export function Badge({ tone = 'neutral', icon, children, className }: { tone?: Tone; icon?: IconName; children: ReactNode; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.8rem] font-medium', TONES[tone], className)}>
      {icon ? <Icon name={icon} size={14} strokeWidth={2} /> : null}
      {children}
    </span>
  );
}
