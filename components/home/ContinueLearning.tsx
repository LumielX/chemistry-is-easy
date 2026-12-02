'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useProgress } from '@/lib/progress/store';

const NONE: string[] = [];
const subscribeNoop = () => () => {};

/** "Pick up where you left off" — only after hydration, since progress lives in localStorage. */
export function ContinueLearning({ chapters }: { chapters: { id: string; title: string; number: number; href: string }[] }) {
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const recent = useProgress((s) => s.recent ?? NONE);
  if (!hydrated) return null;
  const last = recent.map((id) => chapters.find((c) => c.id === id)).find(Boolean);
  if (!last) return null;
  return (
    <Link href={last.href} className="cie-press flex items-center gap-3 rounded-md border border-line bg-surface px-4 py-3 hover:border-line-strong">
      <Icon name="book" className="text-accent-ink" />
      <span>
        <span className="block text-[0.82rem] text-muted">เรียนต่อจากที่ค้างไว้</span>
        <span className="font-semibold">
          บทที่ {last.number} {last.title}
        </span>
      </span>
      <Icon name="arrow-right" className="ml-auto text-muted" />
    </Link>
  );
}
