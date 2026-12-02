'use client';

import clsx from 'clsx';
import { useId } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { Rich } from '@/components/ui/RichText';
import type { PreparedQuestion } from '@/lib/content/rich-text';
import type { Answer, GradedQuestion, SelfRating } from '@/lib/quiz-engine/grading';

const TYPE_LABEL: Record<PreparedQuestion['type'], string> = {
  mcq: 'เลือกตอบ',
  multi: 'เลือกได้หลายข้อ',
  truefalse: 'ถูกหรือผิด',
  numerical: 'คำนวณ',
  problem: 'หลายขั้นตอน',
  conceptual: 'อธิบาย (ไม่นับคะแนน)',
};

const parseNum = (s: string): number | null => {
  const n = Number(s.replace(',', '.').trim());
  return s.trim() === '' || !Number.isFinite(n) ? null : n;
};

/** Anchors are heading ids on the lesson page, or full paths when the quiz is on its own page. */
export const anchorHref = (a: string) => (a.startsWith('/') ? a : `#${a}`);

const INPUT = 'cie-num min-h-11 w-40 rounded-sm border border-line-strong bg-surface px-3';

export function QuestionCard({
  q,
  index,
  answer,
  onAnswer,
  graded,
}: {
  q: PreparedQuestion;
  index: number;
  answer: Answer | undefined;
  onAnswer: (a: Answer) => void;
  /** Present after submitting: the card shows the result and locks. */
  graded?: GradedQuestion;
}) {
  const id = useId();
  const locked = Boolean(graded);
  const choice = (checked: boolean, label: React.ReactNode, onChange: () => void, type: 'radio' | 'checkbox', key: string) => (
    <label
      key={key}
      className={clsx(
        'flex min-h-11 cursor-pointer items-start gap-3 rounded-sm border px-3 py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent',
        checked ? 'border-accent bg-accent-soft' : 'border-line bg-surface hover:border-line-strong',
        locked && 'cursor-default',
      )}
    >
      <input type={type} name={`${id}-choice`} checked={checked} disabled={locked} onChange={onChange} className="mt-1 h-4 w-4 shrink-0" />
      <span>{label}</span>
    </label>
  );

  return (
    <fieldset className="rounded-lg border border-line bg-surface p-5">
      <legend className="sr-only">ข้อ {index + 1}</legend>
      <div className="flex flex-wrap items-center gap-2">
        <span className="cie-num font-semibold">ข้อ {index + 1}</span>
        <Badge>{TYPE_LABEL[q.type]}</Badge>
      </div>
      <p className="mt-2 leading-relaxed">
        <Rich segments={q.rich.prompt} />
      </p>

      <div className="mt-3 grid gap-2">
        {q.type === 'mcq' &&
          q.rich.options!.map((o, i) =>
            choice(answer?.type === 'mcq' && answer.index === i, <Rich segments={o} />, () => onAnswer({ type: 'mcq', index: i }), 'radio', String(i)),
          )}
        {q.type === 'multi' &&
          q.rich.options!.map((o, i) => {
            const sel = answer?.type === 'multi' ? answer.indices : [];
            const on = sel.includes(i);
            return choice(on, <Rich segments={o} />, () => onAnswer({ type: 'multi', indices: on ? sel.filter((x) => x !== i) : [...sel, i] }), 'checkbox', String(i));
          })}
        {q.type === 'truefalse' &&
          ([true, false] as const).map((v) =>
            choice(answer?.type === 'truefalse' && answer.value === v, v ? 'ถูก' : 'ผิด', () => onAnswer({ type: 'truefalse', value: v }), 'radio', String(v)),
          )}
        {q.type === 'numerical' && (
          <label className="flex flex-wrap items-center gap-2">
            <span className="sr-only">คำตอบของข้อ {index + 1}</span>
            <input
              inputMode="decimal"
              disabled={locked}
              className={INPUT}
              defaultValue={answer?.type === 'numerical' && answer.value !== null ? String(answer.value) : ''}
              onChange={(e) => onAnswer({ type: 'numerical', value: parseNum(e.target.value) })}
            />
            <span className="text-muted">{q.unit}</span>
          </label>
        )}
        {q.type === 'problem' &&
          q.steps.map((s, i) => {
            const vals = answer?.type === 'problem' ? answer.values : [];
            return (
              <label key={i} className="grid gap-1">
                <span>
                  ขั้นที่ {i + 1}: <Rich segments={q.rich.steps![i]!.prompt} />
                </span>
                <span className="flex items-center gap-2">
                  <input
                    inputMode="decimal"
                    disabled={locked}
                    className={INPUT}
                    defaultValue={vals[i] != null ? String(vals[i]) : ''}
                    onChange={(e) => {
                      const next = q.steps.map((_, k) => (k === i ? parseNum(e.target.value) : (vals[k] ?? null)));
                      onAnswer({ type: 'problem', values: next });
                    }}
                  />
                  <span className="text-muted">{s.unit}</span>
                </span>
              </label>
            );
          })}
        {q.type === 'conceptual' && (
          <label className="grid gap-1">
            <span className="text-[0.92rem] text-muted">เขียนคำอธิบายของคุณ แล้วเทียบกับคำตอบตัวอย่างหลังส่ง</span>
            <textarea
              rows={4}
              disabled={locked}
              className="rounded-sm border border-line-strong bg-surface px-3 py-2"
              defaultValue={answer?.type === 'conceptual' ? answer.text : ''}
              onChange={(e) => onAnswer({ type: 'conceptual', text: e.target.value, selfRating: answer?.type === 'conceptual' ? answer.selfRating : null })}
            />
          </label>
        )}
      </div>

      {graded ? <Feedback q={q} graded={graded} answer={answer} onAnswer={onAnswer} /> : null}
    </fieldset>
  );
}

function Feedback({ q, graded, answer, onAnswer }: { q: PreparedQuestion; graded: GradedQuestion; answer: Answer | undefined; onAnswer: (a: Answer) => void }) {
  if (q.type === 'conceptual') {
    const rating = answer?.type === 'conceptual' ? answer.selfRating : null;
    const text = answer?.type === 'conceptual' ? answer.text : '';
    const options: [SelfRating, string][] = [
      ['correct', 'ตรงกับคำตอบตัวอย่าง'],
      ['partial', 'ตรงบางส่วน'],
      ['wrong', 'ยังไม่ตรง'],
    ];
    return (
      <div className="mt-4 rounded-md bg-info-soft px-4 py-3">
        <p className="font-semibold text-info-ink">คำตอบตัวอย่าง</p>
        <p className="mt-1">
          <Rich segments={q.rich.sampleAnswer!} />
        </p>
        <p className="mt-2 text-[0.92rem]">
          <Rich segments={q.rich.explanation} />
        </p>
        <fieldset className="mt-3">
          <legend className="text-[0.92rem] font-medium">ประเมินตัวเอง (ไม่นับคะแนน)</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {options.map(([v, label]) => (
              <label key={v} className="flex min-h-11 items-center gap-2 rounded-sm border border-line bg-surface px-3">
                <input type="radio" name={`${q.id}-self`} checked={rating === v} onChange={() => onAnswer({ type: 'conceptual', text, selfRating: v })} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    );
  }
  const ok = graded.correct;
  return (
    <div className={clsx('mt-4 rounded-md px-4 py-3', ok ? 'bg-ok-soft' : 'bg-bad-soft')}>
      <p className={clsx('flex items-center gap-2 font-semibold', ok ? 'text-ok-ink' : 'text-bad-ink')}>
        <Icon name={ok ? 'check' : 'cross'} size={18} strokeWidth={2.2} />
        {ok ? 'ถูกต้อง' : graded.score > 0 ? `ถูกบางส่วน (${Math.round(graded.score * 100)}%)` : graded.answered ? 'ยังไม่ถูก' : 'ไม่ได้ตอบ'}
      </p>
      {!ok ? <p className="mt-1 text-[0.95rem]">คำตอบที่ถูก: {graded.expected}</p> : null}
      {graded.whyWrong ? <p className="mt-1 text-[0.95rem]">ทำไมตัวเลือกที่เลือกจึงผิด: {graded.whyWrong}</p> : null}
      <p className="mt-2 text-[0.95rem]">
        <Rich segments={q.rich.explanation} />
      </p>
      {q.anchor ? (
        <a href={anchorHref(q.anchor)} className="mt-2 inline-block text-[0.92rem] font-medium text-accent-ink underline underline-offset-4">
          กลับไปอ่านหัวข้อนี้
        </a>
      ) : null}
    </div>
  );
}
