'use client';

import { STAGES, selectStages, useProgress } from '@/lib/progress/store';

/** How many of the six stages the learner has marked done (stored on this device). */
export function ChapterProgress({ chapterId }: { chapterId: string }) {
  const done = useProgress(selectStages(chapterId)).length;
  const pct = Math.round((done / STAGES.length) * 100);
  return (
    <div className="mt-5 flex max-w-sm items-center gap-3">
      <div
        role="progressbar"
        aria-label="ความคืบหน้าในบทนี้"
        aria-valuemin={0}
        aria-valuemax={STAGES.length}
        aria-valuenow={done}
        aria-valuetext={`ทำเสร็จ ${done} จาก ${STAGES.length} ขั้น`}
        className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2 shadow-[inset_0_0_0_1px_var(--border)]"
      >
        <div className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out" style={{ width: `${pct}%` }} />
      </div>
      <span className="cie-num shrink-0 text-[0.85rem] text-muted">
        {done}/{STAGES.length} ขั้น
      </span>
    </div>
  );
}
