import { Rich } from '@/components/ui/RichText';
import { toRich, type RichContext } from '@/lib/content/rich-text';
import type { Chapter } from '@/lib/content/types';
import { WeakTopics } from './WeakTopics';

/** The Review stage: what to revisit, why the chapter matters, uses, extras and sources. Server component. */
export function ReviewSection({ chapter, ctx }: { chapter: Chapter; ctx: RichContext }) {
  const r = (s: string) => <Rich segments={toRich(s, ctx)} />;
  return (
    <div className="grid gap-10">
      <WeakTopics chapterId={chapter.id} />

      <section aria-labelledby="importance">
        <h3 id="importance" className="text-[1.15rem]">ทำไมบทนี้สำคัญ</h3>
        <p className="mt-2 max-w-[70ch]">{r(chapter.importance)}</p>
      </section>

      <section aria-labelledby="applications">
        <h3 id="applications" className="text-[1.15rem]">ในชีวิตจริง</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {chapter.applications.map((a) => (
            <li key={a.title} className="rounded-md border border-line bg-surface p-4">
              <p className="font-semibold">{a.title}</p>
              <p className="mt-1 text-[0.95rem]">{r(a.text)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="fun-facts">
        <h3 id="fun-facts" className="text-[1.15rem]">เกร็ดน่ารู้</h3>
        <ul className="mt-2 grid max-w-[70ch] list-disc gap-1.5 pl-5">
          {chapter.funFacts.map((f, i) => <li key={i}>{r(f)}</li>)}
        </ul>
      </section>

      <section aria-labelledby="further">
        <h3 id="further" className="text-[1.15rem]">อ่านเพิ่มเติม</h3>
        <ul className="mt-2 grid max-w-[70ch] gap-2">
          {chapter.furtherReading.map((f) => (
            <li key={f.title}>
              {f.url ? (
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent-ink underline underline-offset-4">
                  {f.title}
                  <span className="sr-only"> (เปิดในแท็บใหม่)</span>
                </a>
              ) : (
                <span className="font-medium">{f.title}</span>
              )}
              <span className="block text-[0.92rem] text-muted">{f.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sources">
        <h3 id="sources" className="text-[1.15rem]">แหล่งอ้างอิง</h3>
        <ol className="mt-2 grid max-w-[75ch] list-decimal gap-2 pl-5 text-[0.93rem]">
          {chapter.sources.map((s, i) => (
            <li key={i}>
              {s.kind === 'web' ? (
                <>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent-ink underline underline-offset-4">
                    {s.title}
                    <span className="sr-only"> (เปิดในแท็บใหม่)</span>
                  </a>
                  . {s.publisher}. เข้าถึงเมื่อ <span className="cie-num">{s.accessed}</span>
                  {s.detail ? ` · ${s.detail}` : ''}
                </>
              ) : (
                <>
                  {s.title}. {s.publisher}
                  {s.year ? ` (${s.year})` : ''}. {s.chapterRef}
                </>
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
