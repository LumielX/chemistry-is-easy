import { describe, expect, it } from 'vitest';
import { buildReviewPlan, gradeQuestion, gradeQuiz, type Answer } from '@/lib/quiz-engine/grading';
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
        out[q.id] = { type: 'numerical', value: q.answer };
        break;
      case 'problem':
        out[q.id] = { type: 'problem', values: q.steps.map((s) => s.answer) };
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
    expect(gradeQuestion(q, { type: 'numerical', value: 8.07 }).correct).toBe(true);
    expect(gradeQuestion(q, { type: 'numerical', value: 8.2 }).correct).toBe(false);
  });

  it('gives problem questions credit per correct step', () => {
    const q: QuizQuestion = {
      ...(byId('q6') as Extract<QuizQuestion, { type: 'problem' }>),
      steps: [
        { prompt: 'a', answer: 2, unit: 'mol', tolerance: 0.01 },
        { prompt: 'b', answer: 10, unit: 'g', tolerance: 0.01 },
      ],
    };
    expect(gradeQuestion(q, { type: 'problem', values: [2, 99] }).score).toBe(0.5);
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
