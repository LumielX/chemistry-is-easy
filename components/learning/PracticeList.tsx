'use client';

import { Badge } from '@/components/ui/Badge';
import { Rich, RichMathBlock } from '@/components/ui/RichText';
import { DIFFICULTY_LABEL } from '@/lib/content/taxonomy';
import type { PreparedProblem } from '@/lib/content/rich-text';

/** Practice problems: try first, then open a hint, then the step-by-step solution. */
export function PracticeList({ problems }: { problems: PreparedProblem[] }) {
  return (
    <ol className="grid gap-4">
      {problems.map((p, i) => (
        <li key={p.id} className="rounded-lg border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[1.02rem]">ข้อ {i + 1}</h3>
            <Badge>{DIFFICULTY_LABEL[p.difficulty]}</Badge>
          </div>
          <p className="mt-2 leading-relaxed">
            <Rich segments={p.rich.prompt} />
          </p>
          {p.rich.given?.length ? (
            <ul className="mt-2 grid gap-0.5 text-[0.95rem] text-muted">
              {p.rich.given.map((g, j) => (
                <li key={j}>
                  <Rich segments={g} />
                </li>
              ))}
            </ul>
          ) : null}
          {p.rich.hint ? (
            <details className="mt-3">
              <summary className="min-h-10 cursor-pointer py-1.5 text-[0.92rem] font-semibold text-accent-ink">ขอคำใบ้</summary>
              <p className="text-[0.95rem]">
                <Rich segments={p.rich.hint} />
              </p>
            </details>
          ) : null}
          <details className="mt-2 rounded-md bg-surface-2 px-4 py-2">
            <summary className="min-h-10 cursor-pointer py-1.5 font-semibold">ดูเฉลยทีละขั้น</summary>
            <ol className="mt-2 grid gap-3">
              {p.rich.solution.map((s, j) => (
                <li key={j}>
                  <p className="font-medium">
                    {j + 1}. <Rich segments={s.label} />
                  </p>
                  {s.detail ? (
                    <p className="text-muted">
                      <Rich segments={s.detail} />
                    </p>
                  ) : null}
                  {s.latexHtml ? <RichMathBlock html={s.latexHtml} /> : null}
                </li>
              ))}
            </ol>
            <p className="mt-3 font-semibold">
              คำตอบ: <Rich segments={p.rich.answer} />
            </p>
          </details>
        </li>
      ))}
    </ol>
  );
}
