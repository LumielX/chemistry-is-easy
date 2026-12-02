import { countSigFigs, parseMeasured, roundToSigFigs } from '@/lib/chemistry-engine/sigfig';
import type { Chapter, Difficulty, ProblemStep, QuizQuestion } from '@/lib/content/types';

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
  /** Numbers are kept as typed, so "2" and "2.0" stay different. */
  | { type: 'numerical'; text: string }
  | { type: 'conceptual'; text: string; selfRating: SelfRating | null }
  | { type: 'problem'; texts: string[] };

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
  /** Why a wrong answer is wrong: the MCQ option's note, or a note on a typed number. */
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

type NumericTarget = Pick<ProblemStep, 'answer' | 'tolerance' | 'sigFigs'>;

/** The expected answer as a student should write it: 2 sig figs of 2 → "2.0". */
export function expectedText(t: NumericTarget): string {
  return t.sigFigs ? roundToSigFigs(t.answer, t.sigFigs) : String(t.answer);
}

/**
 * Which on-screen keyboard a number box should ask for. The decimal keypad has
 * no × or ^, so answers that may need scientific notation (recorded sig figs,
 * very large or very small values) get the full keyboard.
 */
export function keypadFor(t: Pick<ProblemStep, 'answer' | 'sigFigs'>): 'decimal' | 'text' {
  const a = Math.abs(t.answer);
  return t.sigFigs !== undefined || a >= 1e6 || (a !== 0 && a < 1e-3) ? 'text' : 'decimal';
}

/** Thousands separators as Thai and English write them: "1,000" → "1000". Any other comma is left (and rejected). */
const stripThousands = (s: string) => (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(s.trim()) ? s.replace(/,/g, '') : s);

type NumericResult = { answered: boolean; correct: boolean; note?: string };

/** Grades one typed number: readable, close enough, and (if asked) with the right significant figures. */
export function gradeNumber(text: string, t: NumericTarget): NumericResult {
  if (!text.trim()) return { answered: false, correct: false };
  const p = parseMeasured(stripThousands(text));
  if (!p.ok) return { answered: true, correct: false, note: p.errorTh };
  const value = Number(`${p.negative ? '-' : ''}${p.coef}e${p.scale}`);
  if (!withinTolerance(value, t.answer, t.tolerance)) return { answered: true, correct: false };
  if (t.sigFigs) {
    const c = countSigFigs(stripThousands(text));
    const n = 'count' in c ? c.count : 0;
    if (n !== t.sigFigs) {
      return { answered: true, correct: false, note: `ค่าใกล้เคียงแล้ว แต่ต้องบันทึกให้มีเลขนัยสำคัญ ${t.sigFigs} ตัว (คำตอบนี้มี ${n} ตัว)` };
    }
  }
  return { answered: true, correct: true };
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
      const chosen = answer?.type === 'multi' ? [...new Set(answer.indices)] : [];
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
      const text = answer?.type === 'numerical' ? answer.text.trim() : '';
      const r = gradeNumber(text, question);
      return {
        ...base,
        answered: r.answered,
        score: r.correct ? 1 : 0,
        correct: r.correct,
        given: r.answered ? `${text} ${question.unit}` : NOT_ANSWERED,
        expected: `${expectedText(question)} ${question.unit}`,
        whyWrong: r.note,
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
      const texts = answer?.type === 'problem' ? answer.texts.map((t) => t.trim()) : [];
      const results = question.steps.map((s, i) => gradeNumber(texts[i] ?? '', s));
      const hits = results.filter((r) => r.correct).length;
      const score = question.steps.length ? hits / question.steps.length : 0;
      const notes = results.flatMap((r, i) => (r.note ? [`ขั้นที่ ${i + 1}: ${r.note}`] : []));
      return {
        ...base,
        answered: results.some((r) => r.answered),
        score,
        correct: score === 1,
        given: question.steps.map((s, i) => `${texts[i] || '—'} ${s.unit}`).join(' · '),
        expected: question.steps.map((s) => `${expectedText(s)} ${s.unit}`).join(' · '),
        whyWrong: notes.length ? notes.join(' · ') : undefined,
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
