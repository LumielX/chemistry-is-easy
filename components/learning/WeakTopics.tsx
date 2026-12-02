'use client';

import { useProgress } from '@/lib/progress/store';

const NONE: string[] = [];

/** Topics the learner's last quiz flagged, read from local progress. */
export function WeakTopics({ chapterId }: { chapterId: string }) {
  const topics = useProgress((s) => s.chapters[chapterId]?.weakTopics ?? NONE);
  const attempted = useProgress((s) => (s.chapters[chapterId]?.attempts ?? 0) > 0);
  return (
    <section aria-labelledby="weak-topics" className="rounded-lg border border-line bg-surface p-5">
      <h3 id="weak-topics" className="text-[1.15rem]">หัวข้อที่ควรทบทวน</h3>
      {!attempted ? (
        <p className="mt-1 text-muted">ทำแบบทดสอบด้านบนก่อน แล้วระบบจะบอกว่าควรกลับไปอ่านหัวข้อไหน</p>
      ) : topics.length ? (
        <ul className="mt-2 grid list-disc gap-1 pl-5">
          {topics.map((t) => <li key={t}>{t}</li>)}
        </ul>
      ) : (
        <p className="mt-1 text-ok-ink">แบบทดสอบครั้งล่าสุดไม่มีหัวข้อที่ต้องทบทวน</p>
      )}
    </section>
  );
}
