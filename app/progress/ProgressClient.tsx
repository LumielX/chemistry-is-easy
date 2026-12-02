'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { STAGES, courseCompletion, stageCompletion, useProgress } from '@/lib/progress/store';

interface ChapterInfo {
  id: string;
  number: number;
  title: string;
  href: string;
  quizHref: string;
}

const subscribeNoop = () => () => {};

export function ProgressClient({ chapters }: { chapters: ChapterInfo[] }) {
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const progress = useProgress((s) => s.chapters);
  if (!hydrated) return <p className="text-muted">กำลังอ่านความคืบหน้าที่บันทึกในเครื่องนี้</p>;

  const overall = courseCompletion(progress, chapters.length);
  const weak = chapters.flatMap((c) => (progress[c.id]?.weakTopics ?? []).map((t) => ({ chapter: c, topic: t })));

  return (
    <div className="grid gap-10">
      <section aria-labelledby="overall" className="rounded-lg border border-line bg-surface p-5">
        <h2 id="overall" className="text-[1.15rem]">ภาพรวม</h2>
        <p className="cie-num mt-1 text-[2rem] font-semibold">{overall}%</p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={overall} aria-valuemin={0} aria-valuemax={100} aria-label="ความคืบหน้าทั้งหมด">
          <div className="h-full rounded-full bg-primary" style={{ width: `${overall}%` }} />
        </div>
        <p className="mt-2 text-[0.88rem] text-muted">คิดจากขั้นที่ทำเครื่องหมายว่าเสร็จแล้วในทุกบท</p>
      </section>

      <section aria-labelledby="by-chapter">
        <h2 id="by-chapter" className="text-[1.3rem]">รายบท</h2>
        {chapters.length ? (
          <ul className="mt-3 grid gap-3">
            {chapters.map((c) => {
              const p = progress[c.id];
              return (
                <li key={c.id} className="rounded-md border border-line bg-surface p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={c.href} className="font-semibold hover:text-accent-ink">บทที่ {c.number} {c.title}</Link>
                    <span className="cie-num text-[0.88rem] text-muted">{stageCompletion(p)}%</span>
                    {p?.bestScore !== undefined ? (
                      <Badge tone={p.bestScore >= 60 ? 'ok' : 'warn'} icon={p.bestScore >= 60 ? 'check' : 'warning'}>คะแนนดีที่สุด {p.bestScore}%</Badge>
                    ) : null}
                  </div>
                  <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="ขั้นที่เสร็จแล้ว">
                    {STAGES.map((s) => {
                      const done = p?.stages.includes(s.id) ?? false;
                      return (
                        <li key={s.id}>
                          <Badge tone={done ? 'ok' : 'neutral'} icon={done ? 'check' : undefined}>
                            {s.label}
                            <span className="sr-only">{done ? ' เสร็จแล้ว' : ' ยังไม่เสร็จ'}</span>
                          </Badge>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-muted">ยังไม่มีบทเรียนให้ติดตาม</p>
        )}
      </section>

      <section aria-labelledby="weak">
        <h2 id="weak" className="text-[1.3rem]">หัวข้อที่ควรทบทวน</h2>
        {weak.length ? (
          <ul className="mt-3 grid gap-2">
            {weak.map((w) => (
              <li key={`${w.chapter.id}-${w.topic}`} className="flex flex-wrap items-center gap-2">
                <Icon name="warning" size={18} className="text-warn-ink" />
                <span>{w.topic}</span>
                <Link href={w.chapter.href} className="text-[0.9rem] text-accent-ink underline underline-offset-4">บทที่ {w.chapter.number}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted">ยังไม่มี หัวข้อที่ควรทบทวนจะขึ้นที่นี่หลังทำแบบทดสอบ</p>
        )}
      </section>
    </div>
  );
}
