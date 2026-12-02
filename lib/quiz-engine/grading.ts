import type { Chapter, Difficulty, QuizQuestion } from '@/lib/content/types';

/**
 * Quiz grading and the review report. Pure functions: the same code grades in
 * the browser and runs under Vitest.
 *
 * Conceptual ("อธิบาย") questions are self-assessed against a sample answer and
 * are NEVER counted in the score (brief §2.6) — they are reported separately.
 */

export type SelfRating = 'correct' | 'partial' | 'wrong';

export type Answer =
  | { type: 'mcq'; index: number | null }
  | { type: 'multi'; indices: number[] }
  | { type: 'truefalse'; value: boolean | null }
  | { type: 'numerical'; value: number | null }
  | { type: 'conceptual'; text: string; selfRating: SelfRating | null }
  | { type: 'problem'; values: (number | null)[] };

export interface GradedQuestion {
  question: QuizQuestion;
  answer: Answer | undefined;
  /** 0–1. Partial credit for multi-select and multi-step problems. */
  score: number;
  correct: boolean;
  answered: boolean;
  /** False for conceptual questions. */
  scored: boolean;
  given: string;
  expected: string;
  /** For a wrong MCQ pick: why that option is wrong (from the content file). */
  whyWrong?: string;
}

export interface QuizResult {
  graded: GradedQuestion[];
  earned: number;
  total: number;
  percent: number;
  correctCount: number;
  answeredCount: number;
  passed: boolean;
  /** Topics to revisit, worst first. Scored questions only. */
  weakTopics: { topic: string; wrong: number; total: number; anchors: string[] }[];
  byDifficulty: Record<Difficulty, { correct: number; total: number }>;
  /** Conceptual questions and how the learner rated themselves. */
  selfAssessed: { id: string; rating: SelfRating | null }[];
}

export const PASS_MARK = 60;
const NOT_ANSWERED = 'ไม่ได้ตอบ';

function withinTolerance(given: number, expected: number, tolerance: number): boolean {
  if (expected === 0) return Math.abs(given) <= Math.max(tolerance, 1e-9);
  return Math.abs(given - expected) / Math.abs(expected) <= tolerance;
}

export function gradeQuestion(question: QuizQuestion, answer: Answer | undefined): GradedQuestion {
  const base = { question, answer, scored: true };

  switch (question.type) {
    case 'mcq': {
      const index = answer?.type === 'mcq' ? answer.index : null;
      const correctIndex = question.options.findIndex((o) => o.correct);
      const picked = index === null ? undefined : question.options[index];
      const correct = index === correctIndex;
      return {
        ...base,
        answered: index !== null,
        score: correct ? 1 : 0,
        correct,
        given: picked?.text ?? NOT_ANSWERED,
        expected: question.options[correctIndex]?.text ?? '',
        whyWrong: !correct && picked ? picked.whyWrong : undefined,
      };
    }
    case 'multi': {
      const chosen = answer?.type === 'multi' ? answer.indices : [];
      const correctIdx = question.options.flatMap((o, i) => (o.correct ? [i] : []));
      const correctSet = new Set(correctIdx);
      const hits = chosen.filter((i) => correctSet.has(i)).length;
      const misses = chosen.length - hits;
      const score = correctSet.size ? Math.max(0, (hits - misses) / correctSet.size) : 0;
      return {
        ...base,
        answered: chosen.length > 0,
        score,
        correct: score === 1,
        given: chosen.length ? chosen.map((i) => question.options[i]?.text ?? '').join(', ') : NOT_ANSWERED,
        expected: correctIdx.map((i) => question.options[i]!.text).join(', '),
      };
    }
    case 'truefalse': {
      const value = answer?.type === 'truefalse' ? answer.value : null;
      const correct = value === question.correct;
      return {
        ...base,
        answered: value !== null,
        score: correct ? 1 : 0,
        correct,
        given: value === null ? NOT_ANSWERED : value ? 'ถูก' : 'ผิด',
        expected: question.correct ? 'ถูก' : 'ผิด',
      };
    }
    case 'numerical': {
      const value = answer?.type === 'numerical' ? answer.value : null;
      const correct = value !== null && withinTolerance(value, question.answer, question.tolerance);
      return {
        ...base,
        answered: value !== null,
        score: correct ? 1 : 0,
        correct,
        given: value === null ? NOT_ANSWERED : `${value} ${question.unit}`,
        expected: `${question.answer} ${question.unit}`,
      };
    }
    case 'conceptual': {
      const rating = answer?.type === 'conceptual' ? answer.selfRating : null;
      return {
        ...base,
        scored: false,
        answered: rating !== null,
        score: 0,
        correct: rating === 'correct',
        given: answer?.type === 'conceptual' && answer.text ? answer.text : NOT_ANSWERED,
        expected: question.sampleAnswer,
      };
    }
    case 'problem': {
      const values = answer?.type === 'problem' ? answer.values : [];
      const hits = question.steps.filter((s, i) => {
        const v = values[i];
        return v !== null && v !== undefined && withinTolerance(v, s.answer, s.tolerance);
      }).length;
      const score = question.steps.length ? hits / question.steps.length : 0;
      return {
        ...base,
        answered: values.some((v) => v !== null && v !== undefined),
        score,
        correct: score === 1,
        given: question.steps.map((s, i) => `${values[i] ?? '—'} ${s.unit}`).join(' · '),
        expected: question.steps.map((s) => `${s.answer} ${s.unit}`).join(' · '),
      };
    }
  }
}

export function gradeQuiz(questions: QuizQuestion[], answers: Record<string, Answer>): QuizResult {
  const graded = questions.map((q) => gradeQuestion(q, answers[q.id]));
  const scored = graded.filter((g) => g.scored);

  const total = scored.reduce((n, g) => n + (g.question.points ?? 1), 0);
  const earned = scored.reduce((n, g) => n + g.score * (g.question.points ?? 1), 0);
  const percent = total === 0 ? 0 : (earned / total) * 100;

  const topics = new Map<string, { wrong: number; total: number; anchors: Set<string> }>();
  for (const g of scored) {
    const t = topics.get(g.question.topic) ?? { wrong: 0, total: 0, anchors: new Set<string>() };
    t.total++;
    if (g.score < 1) {
      t.wrong++;
      if (g.question.anchor) t.anchors.add(g.question.anchor);
    }
    topics.set(g.question.topic, t);
  }

  const byDifficulty: Record<Difficulty, { correct: number; total: number }> = {
    1: { correct: 0, total: 0 },
    2: { correct: 0, total: 0 },
    3: { correct: 0, total: 0 },
  };
  for (const g of scored) {
    byDifficulty[g.question.difficulty].total++;
    if (g.correct) byDifficulty[g.question.difficulty].correct++;
  }

  return {
    graded,
    earned,
    total,
    percent,
    correctCount: scored.filter((g) => g.correct).length,
    answeredCount: graded.filter((g) => g.answered).length,
    passed: percent >= PASS_MARK,
    weakTopics: [...topics.entries()]
      .filter(([, v]) => v.wrong > 0)
      .map(([topic, v]) => ({ topic, wrong: v.wrong, total: v.total, anchors: [...v.anchors] }))
      .sort((a, b) => b.wrong / b.total - a.wrong / a.total),
    byDifficulty,
    selfAssessed: graded
      .filter((g) => !g.scored)
      .map((g) => ({ id: g.question.id, rating: g.answer?.type === 'conceptual' ? g.answer.selfRating : null })),
  };
}

/** Result banner wording: encouraging but honest. */
export function resultMessage(percent: number): { title: string; detail: string; tone: 'ok' | 'warn' | 'bad' } {
  if (percent >= 90) return { title: 'เยี่ยมมาก', detail: 'เข้าใจบทนี้อย่างมั่นคงแล้ว ไปต่อบทถัดไปได้เลย', tone: 'ok' };
  if (percent >= 75) return { title: 'ทำได้ดี', detail: 'พื้นฐานแน่นแล้ว เหลือเก็บรายละเอียดตามหัวข้อด้านล่าง', tone: 'ok' };
  if (percent >= PASS_MARK)
    return { title: 'ผ่านแล้ว แต่ยังมีจุดที่ควรทบทวน', detail: 'กลับไปอ่านหัวข้อที่แนะนำ แล้วลองทำใหม่อีกครั้ง', tone: 'warn' };
  return { title: 'ยังไม่ผ่าน ไม่เป็นไร', detail: 'ระบบชี้แล้วว่าควรกลับไปอ่านหัวข้อไหน อ่านแล้วลองใหม่', tone: 'bad' };
}

/** Which sections to reread, in priority order. */
export function buildReviewPlan(
  chapter: Chapter,
  result: QuizResult,
): { topic: string; heading: string; anchor: string; missed: number }[] {
  const headings = new Map(chapter.learn.flatMap((b) => (b.kind === 'heading' ? [[b.id, b.text] as const] : [])));
  return result.weakTopics.flatMap((t) =>
    t.anchors.length
      ? t.anchors.map((anchor) => ({ topic: t.topic, heading: headings.get(anchor) ?? t.topic, anchor, missed: t.wrong }))
      : [{ topic: t.topic, heading: t.topic, anchor: '', missed: t.wrong }],
  );
}
