'use client';

import clsx from 'clsx';
import { useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import type { PreparedQuestion } from '@/lib/content/rich-text';
import { useProgress } from '@/lib/progress/store';
import { gradeQuiz, resultMessage, type Answer, type QuizResult } from '@/lib/quiz-engine/grading';
import { QuestionCard, anchorHref } from './QuestionCard';

/** Runs a chapter quiz entirely in the browser and records the score locally. */
export function QuizRunner({
  chapterId,
  questions,
  headings,
}: {
  chapterId: string;
  questions: PreparedQuestion[];
  /** heading id → heading text, for the review plan. */
  headings: Record<string, string>;
}) {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const recordQuiz = useProgress((s) => s.recordQuiz);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const scoredCount = useMemo(() => questions.filter((q) => q.type !== 'conceptual').length, [questions]);

  const submit = () => {
    const r = gradeQuiz(questions, answers);
    setResult(r);
    recordQuiz(chapterId, Math.round(r.percent), r.weakTopics.map((t) => t.topic));
    requestAnimationFrame(() => resultRef.current?.focus());
  };
  const retry = () => {
    setAnswers({});
    setResult(null);
    setAttempt((n) => n + 1);
  };

  const msg = result ? resultMessage(result.percent) : null;
  const plan = result?.weakTopics.flatMap((t) => (t.anchors.length ? t.anchors.map((a) => ({ topic: t.topic, anchor: a })) : [{ topic: t.topic, anchor: '' }])) ?? [];

  return (
    <div className="grid gap-4">
      {result && msg ? (
        // Focus goes to the result heading (read once), not to a live region (which may be read twice).
        <section
          aria-labelledby="quiz-result-title"
          className={clsx('rounded-lg px-5 py-4', msg.tone === 'ok' ? 'bg-ok-soft' : msg.tone === 'warn' ? 'bg-warn-soft' : 'bg-bad-soft')}
        >
          <h2
            id="quiz-result-title"
            ref={resultRef}
            tabIndex={-1}
            className={clsx('flex items-center gap-2 text-[1.15rem] font-semibold', msg.tone === 'ok' ? 'text-ok-ink' : msg.tone === 'warn' ? 'text-warn-ink' : 'text-bad-ink')}
          >
            <Icon name={msg.tone === 'ok' ? 'check' : 'warning'} size={20} />
            <span>
              ผลแบบทดสอบ <span className="cie-num">{Math.round(result.percent)}%</span> · {msg.title}
            </span>
          </h2>
          <p className="mt-1">
            ถูก {result.correctCount} จาก {scoredCount} ข้อที่นับคะแนน · {msg.detail}
          </p>
          {plan.length ? (
            <div className="mt-3">
              <p className="font-semibold">ควรกลับไปทบทวน</p>
              <ul className="mt-1 grid gap-1">
                {plan.map((p, i) => (
                  <li key={i}>
                    {p.anchor ? (
                      <a href={anchorHref(p.anchor)} className="font-medium underline underline-offset-4">
                        {headings[p.anchor] ?? p.topic}
                      </a>
                    ) : (
                      p.topic
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <div key={attempt} className="grid gap-4">
        {questions.map((q, i) => (
          <QuestionCard
            key={q.id}
            q={q}
            index={i}
            answer={answers[q.id]}
            onAnswer={(a) => setAnswers((prev) => ({ ...prev, [q.id]: a }))}
            graded={result?.graded[i]}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {result ? (
          <Button icon="reset" onClick={retry}>
            ทำใหม่อีกครั้ง
          </Button>
        ) : (
          <Button icon="check" onClick={submit}>
            ส่งคำตอบและดูผล
          </Button>
        )}
      </div>
    </div>
  );
}
