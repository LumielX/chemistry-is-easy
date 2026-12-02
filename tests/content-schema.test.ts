import { describe, expect, it } from 'vitest';
import { validateChapter } from '@/lib/content/validate';
import type { Chapter, MCQQuestion, QuizQuestion } from '@/lib/content/types';
import { FIXTURE_CTX, validChapter } from './fixtures/chapters';

/** Clone the valid fixture, apply one break, and return the errors. */
function errorsAfter(mutate: (c: Chapter) => void): string[] {
  const c = structuredClone(validChapter());
  mutate(c);
  return validateChapter(c, FIXTURE_CTX);
}
const q = (c: Chapter, id: string) => c.quiz.find((x) => x.id === id) as QuizQuestion;
const mcq = (c: Chapter, id: string) => q(c, id) as MCQQuestion;
const expectError = (errs: string[], pattern: RegExp) => expect(errs.some((e) => pattern.test(e)), errs.join('\n')).toBe(true);

describe('validateChapter', () => {
  it('accepts the valid fixture', () => {
    expect(validateChapter(validChapter(), FIXTURE_CTX)).toEqual([]);
  });

  describe('sources', () => {
    it('requires at least one source', () => expectError(errorsAfter((c) => (c.sources = [])), /source/));
    it('requires accessed on web sources', () =>
      expectError(errorsAfter((c) => ((c.sources[0] as { accessed: string }).accessed = '1/12/2026')), /accessed/));
    it('rejects impossible dates', () =>
      expectError(errorsAfter((c) => ((c.sources[0] as { accessed: string }).accessed = '2026-13-40')), /accessed/));
    it('rejects page numbers in book sources', () => {
      expectError(errorsAfter((c) => ((c.sources[1] as { chapterRef: string }).chapterRef = 'บทที่ 1 หน้า 12')), /page/);
      expectError(errorsAfter((c) => ((c.sources[1] as { chapterRef: string }).chapterRef = 'Ch. 2, p. 45')), /page/);
    });
    it('requires https URLs', () => expectError(errorsAfter((c) => ((c.sources[0] as { url: string }).url = 'example.org')), /url/));
  });

  describe('multiple choice', () => {
    it('rejects zero correct options', () => expectError(errorsAfter((c) => delete mcq(c, 'q1').options[0]!.correct), /exactly 1 correct/));
    it('rejects two correct options', () =>
      expectError(errorsAfter((c) => (mcq(c, 'q1').options[1]!.correct = true)), /exactly 1 correct/));
    it('requires whyWrong on every wrong option', () =>
      expectError(errorsAfter((c) => delete mcq(c, 'q1').options[1]!.whyWrong), /whyWrong/));
    it('rejects duplicate option text', () => expectError(errorsAfter((c) => (mcq(c, 'q1').options[2]!.text = 'ผิด ก')), /duplicate option/));
    it('rejects a checked MCQ whose computed answer matches a wrong option', () =>
      expectError(
        errorsAfter((c) => {
          mcq(c, 'q2').options[1]!.value = 6.02; // within 1% of the computed 6
        }),
        /computed/,
      ));
    it('rejects a checked MCQ whose correct option is not the computed answer', () =>
      expectError(errorsAfter((c) => (mcq(c, 'q2').check = { fn: 'double', args: { x: 4 } })), /computed/));
    it('rejects an unknown check function', () => expectError(errorsAfter((c) => (mcq(c, 'q2').check = { fn: 'nope', args: {} })), /unknown check/));
  });

  describe('other question types', () => {
    it('requires a wrong option in multi-select', () =>
      expectError(
        errorsAfter((c) => {
          const m = q(c, 'q5') as Extract<QuizQuestion, { type: 'multi' }>;
          m.options[2]!.correct = true;
        }),
        /at least one wrong/,
      ));
    it('rejects a numerical answer that disagrees with its check', () =>
      expectError(errorsAfter((c) => ((q(c, 'q4') as { answer: number }).answer = 9)), /computed/));
    it('rejects a problem step that disagrees with its check', () =>
      expectError(errorsAfter((c) => ((q(c, 'q6') as { steps: { answer: number }[] }).steps[0]!.answer = 3)), /computed/));
    it('requires sigFigs when a step is checked with roundSigFigs (review M1)', () => {
      const step = (c: Chapter) => (q(c, 'q6') as Extract<QuizQuestion, { type: 'problem' }>).steps[0]!;
      expectError(errorsAfter((c) => (step(c).check = { fn: 'roundSigFigs', args: { value: '2.04', n: 2 } })), /sigFigs/);
      expectError(
        errorsAfter((c) => Object.assign(step(c), { sigFigs: 3, check: { fn: 'roundSigFigs', args: { value: '2.04', n: 2 } } })),
        /sigFigs 3 .*n = 2/,
      );
      expectError(errorsAfter((c) => (step(c).sigFigs = 1.5)), /sigFigs/);
    });
    it('requires a long enough explanation', () => expectError(errorsAfter((c) => (q(c, 'q3').explanation = 'สั้น')), /explanation/));
  });

  describe('equations and references', () => {
    it('rejects an unbalanced equation block', () =>
      expectError(
        errorsAfter((c) => {
          const b = c.learn.find((x) => x.kind === 'equation');
          if (b?.kind === 'equation' && b.equation.kind === 'chemical') b.equation.products[0]!.coef = 1;
        }),
        /not balanced/,
      ));
    it('rejects {{eq:id}} pointing at a missing equation', () =>
      expectError(errorsAfter((c) => c.learn.push({ kind: 'text', text: 'ดู {{eq:missing}}' })), /eq:missing/));
    it('rejects a quiz anchor with no heading', () => expectError(errorsAfter((c) => (q(c, 'q1').anchor = 'nowhere')), /anchor/));
    it('rejects a formulaRef to a formula the chapter does not have (review M1)', () =>
      expectError(errorsAfter((c) => c.learn.push({ kind: 'formulaRef', id: 'no-such-formula' })), /formulaRef.*no-such-formula/));
    it('rejects an unknown simulator', () => expectError(errorsAfter((c) => (c.simulators = ['ghost'])), /simulator/));
    it('rejects an unknown figure', () =>
      expectError(errorsAfter((c) => c.learn.push({ kind: 'figure', figure: { id: 'ghost' } })), /figure/));
    it('rejects a heading id that collides with a page id (M2 Task 1)', () => {
      expectError(errorsAfter((c) => c.learn.push({ kind: 'heading', id: 'quiz', text: 'หัวข้อ' })), /reserved/);
      expectError(errorsAfter((c) => c.learn.push({ kind: 'heading', id: 'main', text: 'หัวข้อ' })), /reserved/);
    });
    it('rejects duplicate ids', () => expectError(errorsAfter((c) => (q(c, 'q2').id = 'q1')), /duplicate id/));
  });

  describe('required teaching material', () => {
    it.each([
      ['objectives', (c: Chapter): void => void (c.objectives = c.objectives.slice(0, 2))],
      ['learn', (c: Chapter): void => void (c.learn = c.learn.slice(0, 7))],
      ['formulas', (c: Chapter): void => void (c.formulas = [])],
      ['simulators', (c: Chapter): void => void (c.simulators = [])],
      ['practice', (c: Chapter): void => void (c.practice = c.practice.slice(0, 2))],
      ['quiz', (c: Chapter): void => void (c.quiz = c.quiz.slice(0, 7))],
      ['applications', (c: Chapter): void => void (c.applications = c.applications.slice(0, 1))],
      ['importance', (c: Chapter): void => void (c.importance = 'สั้นเกินไป')],
      ['funFacts', (c: Chapter): void => void (c.funFacts = [])],
      ['furtherReading', (c: Chapter): void => void (c.furtherReading = [])],
    ] as const)('flags missing %s', (field, mutate) => expectError(errorsAfter(mutate), new RegExp(field)));

    it('requires at least 4 question types', () =>
      expectError(
        errorsAfter((c) => {
          c.quiz = c.quiz.filter((x) => x.type === 'mcq' || x.type === 'truefalse');
          while (c.quiz.length < 8) c.quiz.push({ ...(c.quiz[0] as MCQQuestion), id: `extra${c.quiz.length}` });
        }),
        /question types/,
      ));

    it('requires every formula variable to have a meaning and a unit', () =>
      expectError(errorsAfter((c) => (c.formulas[0]!.variables[0]!.unit = '')), /unit/));
  });
});

import { readFileSync } from 'node:fs';
import { buildContentIndexSource, listChapterFiles } from '@/lib/content/index-source';

describe('generated content index', () => {
  it('generated index lists every content file', () => {
    expect(readFileSync('lib/content/generated/index.ts', 'utf8')).toBe(buildContentIndexSource('content/chemistry'));
  });

  it('imports chapter files in grade then file-name order', () => {
    const src = buildContentIndexSource('content/chemistry', ['m5/07-gases.ts', 'm4/02-atoms.ts', 'm4/01-lab-safety.ts']);
    const order = [...src.matchAll(/from '@\/content\/chemistry\/([^']+)'/g)].map((m) => m[1]);
    expect(order).toEqual(['m4/01-lab-safety', 'm4/02-atoms', 'm5/07-gases']);
    expect(src).toContain('export const allChapters: Chapter[] = [c0, c1, c2];');
  });

  it('only picks up m4/m5/m6 chapter files', () => {
    expect(listChapterFiles('content/chemistry').every((f) => /^m[456]\/\d{2}-[a-z0-9-]+\.ts$/.test(f))).toBe(true);
  });
});

import { buildChapterIdsSource, chapterIdFromFile } from '@/lib/content/index-source';

describe('generated chapter ids', () => {
  it('derives the stable id from the file path', () => {
    expect(chapterIdFromFile('m4/01-lab-safety.ts')).toBe('m4-01');
    expect(chapterIdFromFile('m6/14-problem-solving.ts')).toBe('m6-14');
  });
  it('lists ids without importing chapter content', () => {
    const src = buildChapterIdsSource(['m4/01-lab-safety.ts', 'm5/07-gases.ts']);
    expect(src).toContain("export const CHAPTER_IDS: readonly string[] = ['m4-01', 'm5-07'];");
    expect(src).not.toContain('import ');
  });
  it('matches the committed file', () => {
    expect(readFileSync('lib/content/generated/chapter-ids.ts', 'utf8')).toBe(buildChapterIdsSource(listChapterFiles('content/chemistry')));
  });
});

import { validateAll } from '@/lib/content/assert';

describe('validateAll', () => {
  it('collects errors from every chapter', () => {
    const bad = structuredClone(validChapter());
    bad.id = 'm4-98';
    bad.number = 98;
    bad.sources = [];
    const errs = validateAll([validChapter(), bad], FIXTURE_CTX);
    expect(errs.some((e) => e.startsWith('m4-98/'))).toBe(true);
    expect(errs.some((e) => e.startsWith('m4-99/'))).toBe(false);
  });
});
