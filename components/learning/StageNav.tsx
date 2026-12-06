'use client';

import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { STAGE_ICON } from './stage-icons';
import { STAGES, selectStages, useProgress, type Stage } from '@/lib/progress/store';

/**
 * Sticky Learn → Review bar. Highlights the stage in view and ticks the ones
 * marked done; ticks are paired with "(เสร็จแล้ว)" for screen readers.
 */
export function StageNav({ chapterId }: { chapterId: string }) {
  const done = useProgress(selectStages(chapterId));
  const visit = useProgress((s) => s.visit);
  const [current, setCurrent] = useState<Stage>('learn');

  useEffect(() => visit(chapterId), [chapterId, visit]);

  useEffect(() => {
    const els = STAGES.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setCurrent(top.target.id as Stage);
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <nav aria-label="ขั้นตอนการเรียนในบทนี้" className="sticky top-[var(--header-h)] z-30 border-b border-line bg-bg/95 backdrop-blur">
      <ol className="cie-container flex items-center gap-0.5 overflow-x-auto py-2">
        {STAGES.map((s, i) => {
          const isDone = done.includes(s.id);
          return (
            <li key={s.id} className="flex shrink-0 items-center gap-0.5">
              {i > 0 ? <Icon name="chevron-right" size={14} className="text-faint" /> : null}
              <a
                href={`#${s.id}`}
                aria-current={current === s.id ? 'step' : undefined}
                className={clsx(
                  'flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-[0.9rem] font-medium transition-colors duration-200',
                  current === s.id ? 'bg-accent text-on-accent shadow-sm' : 'text-muted hover:bg-surface-2 hover:text-text',
                )}
              >
                {isDone ? <Icon name="check" size={16} strokeWidth={2.2} className={current === s.id ? '' : 'text-ok'} /> : <Icon name={STAGE_ICON[s.id]} size={16} />}
                {s.label}
                {isDone ? <span className="sr-only">(เสร็จแล้ว)</span> : null}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** "Mark this stage done" toggle at the end of each stage. */
export function StageDone({ chapterId, stage }: { chapterId: string; stage: Stage }) {
  const done = useProgress(selectStages(chapterId)).includes(stage);
  const markStage = useProgress((s) => s.markStage);
  const label = STAGES.find((s) => s.id === stage)?.label ?? '';
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => markStage(chapterId, stage, !done)}
      className={clsx(
        'cie-press mt-6 inline-flex min-h-11 items-center gap-2 rounded-md border px-4 text-[0.92rem] font-medium',
        done ? 'border-transparent bg-ok-soft text-ok-ink' : 'border-line-strong bg-surface text-text hover:border-accent',
      )}
    >
      <Icon name={done ? 'check' : 'plus'} size={18} />
      {done ? `ขั้น “${label}” เสร็จแล้ว` : `ทำเครื่องหมายว่าขั้น “${label}” เสร็จแล้ว`}
    </button>
  );
}
