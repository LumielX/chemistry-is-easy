'use client';

import { useSyncExternalStore } from 'react';
import { Badge } from '@/components/ui/Badge';
import { useProgress } from '@/lib/progress/store';

const subscribeNoop = () => () => {};

export function BestScore({ chapterId }: { chapterId: string }) {
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const best = useProgress((s) => s.chapters[chapterId]?.bestScore);
  if (!hydrated || best === undefined) return <Badge>ยังไม่เคยทำ</Badge>;
  return <Badge tone={best >= 60 ? 'ok' : 'warn'} icon={best >= 60 ? 'check' : 'warning'}>คะแนนดีที่สุด {best}%</Badge>;
}
