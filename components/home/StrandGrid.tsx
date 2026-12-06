import Link from 'next/link';
import { chapterHref } from '@/lib/content/registry';
import { STRANDS } from '@/lib/content/taxonomy';
import type { Chapter } from '@/lib/content/types';

/**
 * The six strands, each in its own colour (used across the site). The colours
 * come from flame tests and indicators (PLAN §5), so each card names its source.
 */
export function StrandGrid({ chapters }: { chapters: Chapter[] }) {
  return (
    <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {STRANDS.map((s) => {
        const list = chapters.filter((c) => c.strand === s.id);
        return (
          <li key={s.id} data-accent={s.id} className="cie-lift relative overflow-hidden rounded-lg border border-line bg-surface p-5">
            {/* a flame-coloured wash in the corner */}
            <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent opacity-[0.13] blur-2xl" />
            <div className="relative flex items-start gap-3">
              <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-md border-[1.5px] border-accent bg-accent-soft text-[1.15rem] font-semibold text-accent-ink">
                {s.tile}
              </span>
              <div className="min-w-0">
                <h3 className="text-[1.05rem]">{s.label}</h3>
                <p className="text-[0.8rem] tracking-wide text-muted">{s.labelEn}</p>
              </div>
            </div>
            <ul className="relative mt-3 grid gap-1">
              {list.map((c) => (
                <li key={c.id}>
                  <Link href={chapterHref(c)} className="group flex gap-2 rounded-sm py-0.5 text-[0.92rem] hover:text-accent-ink">
                    <span className="cie-num w-6 shrink-0 text-right font-semibold text-accent-ink">{c.number}</span>
                    <span className="underline-offset-4 group-hover:underline">{c.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="relative mt-3 text-[0.78rem] text-muted">สีประจำหมวด: {s.colourStory}</p>
          </li>
        );
      })}
    </ul>
  );
}
