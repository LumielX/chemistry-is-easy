import clsx from 'clsx';
import type { ReactNode } from 'react';
import type { CalloutVariant } from '@/lib/content/types';
import { Icon, type IconName } from './Icon';

/** Every variant says what it is in words, with an icon — never by colour alone. */
const VARIANTS: Record<CalloutVariant, { label: string; icon: IconName; box: string; ink: string }> = {
  tip: { label: 'เคล็ดลับ', icon: 'bulb', box: 'bg-info-soft', ink: 'text-info-ink' },
  insight: { label: 'เข้าใจให้ลึก', icon: 'star', box: 'bg-accent-soft', ink: 'text-accent-ink' },
  fact: { label: 'รู้ไว้', icon: 'info', box: 'bg-info-soft', ink: 'text-info-ink' },
  mistake: { label: 'จุดที่มักเข้าใจผิด', icon: 'cross', box: 'bg-bad-soft', ink: 'text-bad-ink' },
  warning: { label: 'ระวัง', icon: 'warning', box: 'bg-warn-soft', ink: 'text-warn-ink' },
  supplement: { label: 'เสริม: นอกหลักสูตร', icon: 'plus', box: 'bg-surface-2', ink: 'text-muted' },
};

export function Callout({ variant, title, children }: { variant: CalloutVariant; title?: ReactNode; children: ReactNode }) {
  const v = VARIANTS[variant];
  return (
    <aside className={clsx('rounded-md border border-line px-4 py-3.5', v.box)} aria-label={v.label}>
      <p className={clsx('flex items-center gap-2 text-[0.9rem] font-semibold', v.ink)}>
        <Icon name={v.icon} size={18} />
        <span>{v.label}</span>
        {title ? <span className="font-medium text-text">· {title}</span> : null}
      </p>
      <div className="mt-1.5 text-[0.97rem] leading-relaxed text-text">{children}</div>
    </aside>
  );
}
