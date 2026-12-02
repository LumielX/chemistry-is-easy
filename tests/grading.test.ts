import { describe, expect, it } from 'vitest';
import { buildReviewPlan, expectedText, gradeQuestion, gradeQuiz, keypadFor, type Answer } from '@/lib/quiz-engine/grading';
import type { QuizQuestion } from '@/lib/content/types';
import { validChapter } from './fixtures/chapters';

const chapter = validChapter();
const quiz = chapter.quiz;
const byId = (id: string) => quiz.find((q) => q.id === id) as QuizQuestion;

function perfectAnswers(qs: QuizQuestion[]): Record<string, Answer> {
  const out: Record<string, Answer> = {};
  for (const q of qs) {
    switch (q.type) {
      case 'mcq':
        out[q.id] = { type: 'mcq', index: q.options.findIndex((o) => o.correct) };
        break;
      case 'multi':
        out[q.id] = { type: 'multi', indices: q.options.flatMap((o, i) => (o.correct ? [i] : [])) };
        break;
      case 'truefalse':
        out[q.id] = { type: 'truefalse', value: q.correct };
        break;
      case 'numerical':
        out[q.id] = { type: 'numerical', text: expectedText(q) };
        break;
      case 'problem':
        out[q.id] = { type: 'problem', texts: q.steps.map((s) => expectedText(s)) };
        break;
      case 'conceptual':
        out[q.id] = { type: 'conceptual', text: 'ok', selfRating: 'correct' };
        break;
    }
  }
  return out;
}

describe('gradeQuiz', () => {
  it('scores a perfect attempt at 100 with nothing to review', () => {
    const r = gradeQuiz(quiz, perfectAnswers(quiz));
    expect(r.percent).toBeCloseTo(100, 6);
    expect(r.passed).toBe(true);
    expect(r.weakTopics).toEqual([]);
  });

  it('scores an empty attempt at 0 and flags topics', () => {
    const r = gradeQuiz(quiz, {});
    expect(r.percent).toBe(0);
    expect(r.passed).toBe(false);
    expect(r.weakTopics.length).toBeGreaterThan(0);
  });

  it('never counts conceptual questions in the score', () => {
    const answers = perfectAnswers(quiz);
    const withWrongSelfRating = { ...answers, q7: { type: 'conceptual', text: 'x', selfRating: 'wrong' } as Answer };
    expect(gradeQuiz(quiz, withWrongSelfRating).percent).toBeCloseTo(100, 6);
    const r = gradeQuiz(quiz, withWrongSelfRating);
    expect(r.total).toBe(quiz.filter((q) => q.type !== 'conceptual').length);
    expect(r.selfAssessed).toEqual([{ id: 'q7', rating: 'wrong' }]);
    // …and a self-rated "wrong" is not a weak topic in the review plan either.
    expect(r.weakTopics).toEqual([]);
  });

  it('marks a numerical answer inside the tolerance correct and outside wrong', () => {
    const q = byId('q4'); // answer 8, tolerance 1%
    expect(gradeQuestion(q, { type: 'numerical', text: '8.07' }).correct).toBe(true);
    expect(gradeQuestion(q, { type: 'numerical', text: '8.2' }).correct).toBe(false);
  });

  it('gives problem questions credit per correct step', () => {
    const q: QuizQuestion = {
      ...(byId('q6') as Extract<QuizQuestion, { type: 'problem' }>),
      steps: [
        { prompt: 'a', answer: 2, unit: 'mol', tolerance: 0.01 },
        { prompt: 'b', answer: 10, unit: 'g', tolerance: 0.01 },
      ],
    };
    expect(gradeQuestion(q, { type: 'problem', texts: ['2', '99'] }).score).toBe(0.5);
  });

  it('gives partial, never negative, credit for multi-select', () => {
    const q = byId('q5'); // correct: 0 and 1, wrong: 2
    expect(gradeQuestion(q, { type: 'multi', indices: [0] }).score).toBe(0.5);
    expect(gradeQuestion(q, { type: 'multi', indices: [2] }).score).toBe(0);
    expect(gradeQuestion(q, { type: 'multi', indices: [0, 1] }).correct).toBe(true);
  });

  it('reports the correct option text and the reason a wrong pick is wrong', () => {
    const g = gradeQuestion(byId('q1'), { type: 'mcq', index: 1 });
    expect(g.correct).toBe(false);
    expect(g.expected).toBe('ถูก');
    expect(g.whyWrong).toBe('เพราะ ก');
  });
});

describe('buildReviewPlan', () => {
  it('points missed questions back to their section headings', () => {
    const r = gradeQuiz(quiz, {});
    const plan = buildReviewPlan(chapter, r);
    expect(plan).toContainEqual(expect.objectContaining({ anchor: 'intro', heading: 'บทนำ' }));
  });
});

describe('typed numbers and significant figures (review M1)', () => {
  const density: QuizQuestion = {
    id: 'd',
    type: 'numerical',
    prompt: 'ความหนาแน่นที่บันทึกถูกต้อง',
    answer: 2.0,
    unit: 'g/mL',
    tolerance: 0.005,
    sigFigs: 2,
    explanation: 'x',
    topic: 't',
    difficulty: 2,
  };

  it('with sigFigs set, only the right number of significant figures is correct', () => {
    expect(gradeQuestion(density, { type: 'numerical', text: '2.0' }).correct).toBe(true);
    for (const wrong of ['2', '2.000', '2.01']) {
      const g = gradeQuestion(density, { type: 'numerical', text: wrong });
      expect(g.correct, wrong).toBe(false);
      expect(g.answered).toBe(true);
    }
    expect(gradeQuestion(density, { type: 'numerical', text: '2.000' }).whyWrong).toMatch(/เลขนัยสำคัญ 2 ตัว/);
  });

  it('shows the expected answer with its significant figures, not as a bare float', () => {
    expect(gradeQuestion(density, { type: 'numerical', text: '' }).expected).toBe('2.0 g/mL');
  });

  it('reads scientific notation and thousands separators the way students type them', () => {
    const avogadro: QuizQuestion = { ...density, answer: 6.02e23, sigFigs: undefined, tolerance: 0.001, unit: 'mol⁻¹' };
    expect(gradeQuestion(avogadro, { type: 'numerical', text: '6.02 × 10^23' }).correct).toBe(true);
    expect(gradeQuestion(avogadro, { type: 'numerical', text: '6.02e23' }).correct).toBe(true);
    const thousand: QuizQuestion = { ...density, answer: 1000, sigFigs: undefined, tolerance: 0.001, unit: 'mL' };
    expect(gradeQuestion(thousand, { type: 'numerical', text: '1,000' }).correct).toBe(true);
  });

  it('an unreadable answer counts as answered and says why, instead of "ไม่ได้ตอบ"', () => {
    const g = gradeQuestion(density, { type: 'numerical', text: 'สองจุดศูนย์' });
    expect(g.answered).toBe(true);
    expect(g.correct).toBe(false);
    expect(g.whyWrong).toMatch(/เป็นตัวเลขไม่ได้/);
  });

  it('applies sigFigs per step in problem questions', () => {
    const q = byId('q6') as Extract<QuizQuestion, { type: 'problem' }>;
    const p: QuizQuestion = { ...q, steps: [{ prompt: 'a', answer: 2, unit: 'ตัว', tolerance: 0.001 }, { prompt: 'b', answer: 2.0, unit: 'g/mL', tolerance: 0.005, sigFigs: 2 }] };
    expect(gradeQuestion(p, { type: 'problem', texts: ['2', '2'] }).score).toBe(0.5);
    expect(gradeQuestion(p, { type: 'problem', texts: ['2', '2.0'] }).score).toBe(1);
  });

  it('a repeated multi-select index does not earn extra credit', () => {
    const q = quiz.find((x) => x.type === 'multi') as Extract<QuizQuestion, { type: 'multi' }>;
    const first = q.options.findIndex((o) => o.correct);
    const once = gradeQuestion(q, { type: 'multi', indices: [first] }).score;
    expect(gradeQuestion(q, { type: 'multi', indices: [first, first] }).score).toBe(once);
  });
});

describe('keypadFor (M2 Task 1)', () => {
  it('uses the decimal keypad for plain numbers and the full keyboard when × 10^n may be needed', () => {
    expect(keypadFor({ answer: 2.5 })).toBe('decimal');
    expect(keypadFor({ answer: 2.0, sigFigs: 2 })).toBe('text'); // 1.5 × 10^3-style answers must be typeable
    expect(keypadFor({ answer: 6.02e23 })).toBe('text');
    expect(keypadFor({ answer: 1.0e-7 })).toBe('text');
    expect(keypadFor({ answer: 0 })).toBe('decimal');
  });
});

