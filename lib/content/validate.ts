/**
 * Content validation (PLAN §3.3, §10). Returns a list of human-readable errors,
 * each prefixed with a path like `m4-01/quiz/q3`. An empty list means valid.
 *
 * Runs in tests and at build time, so a chapter with a missing source, an
 * unbalanced equation or a quiz with two right answers never ships.
 */
import { CHECKS, type CheckFn } from '@/lib/chemistry-engine/checks';
import { checkBalance } from '@/lib/chemistry-engine/equation/check';
import type { Chapter, Check, ChoiceOption, QuizQuestion, Source } from './types';

export interface ValidationContext {
  simulatorIds: ReadonlySet<string>;
  figureIds: ReadonlySet<string>;
  checks?: Record<string, CheckFn>;
}

const MIN = {
  objectives: 3,
  learn: 8,
  formulas: 1,
  simulators: 1,
  practice: 3,
  quiz: 8,
  questionTypes: 4,
  applications: 2,
  importanceChars: 40,
  funFacts: 1,
  furtherReading: 1,
  explanationChars: 20,
};

/** Relative closeness used to decide which option "is" the computed answer. */
const MATCH_TOLERANCE = 0.01;

const PAGE_PATTERN = /หน้า\s*\d|(^|[\s,(])pp?\.\s*\d|\bpages?\b/i;
const EQ_REF = /\{\{eq:([\w-]+)\}\}/g;

function isRealDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

const close = (a: number, b: number, rel: number) => Math.abs(a - b) <= Math.max(rel * Math.abs(b), 1e-12);

/** Every string anywhere inside a value, for reference scanning. */
function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out));
  return out;
}

function validateSource(s: Source, path: string, errors: string[]) {
  if (!s.title?.trim() || !s.publisher?.trim()) errors.push(`${path}: source needs a title and a publisher`);
  if (s.kind === 'web') {
    if (!/^https?:\/\/\S+\.\S+/.test(s.url)) errors.push(`${path}: source url must be an absolute http(s) URL`);
    if (!isRealDate(s.accessed)) errors.push(`${path}: source accessed must be a real YYYY-MM-DD date, got "${s.accessed}"`);
  } else {
    if (!s.chapterRef?.trim()) errors.push(`${path}: book source needs chapterRef`);
    if (strings(s).some((x) => PAGE_PATTERN.test(x))) errors.push(`${path}: book sources are cited by chapter only — remove the page number`);
  }
}

/**
 * Ids the site already uses on the lesson page and layout (stage sections, review
 * blocks, the skip-link target). A heading with one of these ids would break
 * #anchors and the page's own landmarks.
 */
export const RESERVED_IDS: ReadonlySet<string> = new Set([
  'main', 'mobile-nav', 'objectives', 'learn', 'explore', 'experiment', 'practice', 'quiz', 'review',
  'importance', 'applications', 'fun-facts', 'further', 'sources', 'weak-topics',
]);

/** sigFigs must be a whole number ≥ 1, and must agree with a roundSigFigs check (which is what makes it a sig-fig question). */
function validateSigFigs(t: { sigFigs?: number; check?: Check }, path: string, errors: string[]) {
  if (t.sigFigs !== undefined && !(Number.isInteger(t.sigFigs) && t.sigFigs >= 1)) errors.push(`${path}: sigFigs must be a whole number ≥ 1`);
  if (t.check?.fn === 'roundSigFigs') {
    const n = Number(t.check.args.n);
    if (t.sigFigs === undefined) errors.push(`${path}: a roundSigFigs answer needs sigFigs (= ${n}) so "2" and "2.0" are graded differently`);
    else if (t.sigFigs !== n) errors.push(`${path}: sigFigs ${t.sigFigs} disagrees with its check (n = ${n})`);
  }
}

function runCheck(check: Check, ctx: ValidationContext, path: string, errors: string[]): number | null {
  const fn = (ctx.checks ?? CHECKS)[check.fn];
  if (!fn) {
    errors.push(`${path}: unknown check function "${check.fn}"`);
    return null;
  }
  try {
    const v = fn(check.args);
    if (!Number.isFinite(v)) throw new Error(`returned ${v}`);
    return v;
  } catch (e) {
    errors.push(`${path}: check "${check.fn}" failed: ${(e as Error).message}`);
    return null;
  }
}

function validateOptions(options: ChoiceOption[], path: string, errors: string[]) {
  const texts = options.map((o) => o.text.trim());
  if (new Set(texts).size !== texts.length) errors.push(`${path}: duplicate option text`);
  options.forEach((o, i) => {
    if (!o.correct && !o.whyWrong?.trim()) errors.push(`${path}/option ${i}: wrong option needs whyWrong`);
  });
}

function validateQuestion(qn: QuizQuestion, path: string, ctx: ValidationContext, headings: Set<string>, errors: string[]) {
  if (qn.explanation.trim().length < MIN.explanationChars) errors.push(`${path}: explanation is too short`);
  if (!qn.topic.trim()) errors.push(`${path}: topic is required`);
  if (qn.anchor && !headings.has(qn.anchor)) errors.push(`${path}: anchor "#${qn.anchor}" has no heading`);

  switch (qn.type) {
    case 'mcq': {
      if (qn.options.length < 2) errors.push(`${path}: mcq needs at least 2 options`);
      const correct = qn.options.filter((o) => o.correct).length;
      if (correct !== 1) errors.push(`${path}: mcq must have exactly 1 correct option, has ${correct}`);
      validateOptions(qn.options, path, errors);
      if (qn.check) {
        const expected = runCheck(qn.check, ctx, path, errors);
        if (expected !== null) {
          const matches = qn.options.filter((o) => o.value !== undefined && close(o.value, expected, MATCH_TOLERANCE));
          if (matches.length !== 1 || !matches[0]!.correct) {
            errors.push(
              `${path}: computed answer ${expected} must match exactly one option and it must be the correct one ` +
                `(matched ${matches.map((m) => `"${m.text}"`).join(', ') || 'none'})`,
            );
          }
        }
      }
      break;
    }
    case 'multi': {
      const correct = qn.options.filter((o) => o.correct).length;
      if (correct < 1) errors.push(`${path}: multi needs at least one correct option`);
      if (correct === qn.options.length) errors.push(`${path}: multi needs at least one wrong option`);
      validateOptions(qn.options, path, errors);
      break;
    }
    case 'numerical': {
      if (!Number.isFinite(qn.answer) || !(qn.tolerance > 0) || !qn.unit.trim()) {
        errors.push(`${path}: numerical needs a finite answer, a unit and a positive tolerance`);
      }
      if (qn.check) {
        const v = runCheck(qn.check, ctx, path, errors);
        if (v !== null && !close(qn.answer, v, qn.tolerance)) errors.push(`${path}: answer ${qn.answer} disagrees with computed ${v}`);
      }
      validateSigFigs(qn, path, errors);
      break;
    }
    case 'problem': {
      if (qn.steps.length === 0) errors.push(`${path}: problem needs steps`);
      qn.steps.forEach((s, i) => {
        if (!Number.isFinite(s.answer) || !(s.tolerance > 0)) errors.push(`${path}/step ${i}: needs a finite answer and positive tolerance`);
        if (s.check) {
          const v = runCheck(s.check, ctx, `${path}/step ${i}`, errors);
          if (v !== null && !close(s.answer, v, s.tolerance)) errors.push(`${path}/step ${i}: answer ${s.answer} disagrees with computed ${v}`);
        }
        validateSigFigs(s, `${path}/step ${i}`, errors);
      });
      break;
    }
    case 'conceptual':
      if (!qn.sampleAnswer.trim()) errors.push(`${path}: conceptual needs a sample answer`);
      break;
    case 'truefalse':
      break;
  }
}

export function validateChapter(c: Chapter, ctx: ValidationContext): string[] {
  const errors: string[] = [];
  const at = (part: string) => `${c.id}/${part}`;

  // Required teaching material (brief §2, "ทุกบทต้องมีครบทุกข้อนี้").
  const counts: [keyof typeof MIN, number][] = [
    ['objectives', c.objectives.length],
    ['learn', c.learn.length],
    ['formulas', c.formulas.length],
    ['simulators', c.simulators.length],
    ['practice', c.practice.length],
    ['quiz', c.quiz.length],
    ['applications', c.applications.length],
    ['funFacts', c.funFacts.length],
    ['furtherReading', c.furtherReading.length],
  ];
  for (const [field, n] of counts) if (n < MIN[field]) errors.push(at(`${field}: needs at least ${MIN[field]}, has ${n}`));
  if (c.importance.trim().length <= MIN.importanceChars) errors.push(at('importance: too short'));
  const types = new Set(c.quiz.map((x) => x.type));
  if (types.size < MIN.questionTypes) errors.push(at(`quiz: needs at least ${MIN.questionTypes} question types, has ${types.size}`));

  // Sources.
  if (c.sources.length === 0) errors.push(at('sources: needs at least one source'));
  c.sources.forEach((s, i) => validateSource(s, at(`sources/${i}`), errors));

  // Formulas.
  for (const f of c.formulas) {
    for (const v of f.variables) {
      if (!v.meaning.trim() || !v.unit.trim()) errors.push(at(`formulas/${f.id}: variable ${v.symbol} needs a meaning and a unit`));
    }
  }

  // Ids.
  const headings = new Set<string>();
  const equations = new Set<string>();
  const ids: [string, string][] = [];
  for (const b of c.learn) {
    if (b.kind === 'heading') {
      headings.add(b.id);
      ids.push(['heading', b.id]);
      if (RESERVED_IDS.has(b.id)) errors.push(at(`learn: heading id "${b.id}" is reserved by the lesson page; choose another`));
    }
    if (b.kind === 'equation') {
      equations.add(b.id);
      ids.push(['equation', b.id]);
    }
  }
  c.quiz.forEach((x) => ids.push(['quiz', x.id]));
  c.practice.forEach((x) => ids.push(['practice', x.id]));
  c.formulas.forEach((x) => ids.push(['formula', x.id]));
  const seen = new Set<string>();
  for (const [kind, id] of ids) {
    const key = `${kind}:${id}`;
    if (seen.has(key)) errors.push(at(`${kind}/${id}: duplicate id`));
    seen.add(key);
  }

  // Blocks.
  c.learn.forEach((b, i) => {
    if (b.kind === 'equation') {
      const r = checkBalance(b.equation);
      if (!r.balanced) {
        const detail = [...r.problems, ...Object.entries(r.atomDiff).map(([el, n]) => `${el} ${n > 0 ? '+' : ''}${n}`), r.chargeDiff ? `charge ${r.chargeDiff}` : '']
          .filter(Boolean)
          .join('; ');
        errors.push(at(`learn/${i} equation ${b.id}: not balanced (${detail})`));
      }
    }
    if (b.kind === 'formulaRef' && !c.formulas.some((f) => f.id === b.id)) errors.push(at(`learn/${i}: formulaRef "${b.id}" is not in chapter.formulas`));
    if (b.kind === 'figure' && !ctx.figureIds.has(b.figure.id)) errors.push(at(`learn/${i}: unknown figure "${b.figure.id}"`));
    if (b.kind === 'simulator' && !ctx.simulatorIds.has(b.simulatorId)) errors.push(at(`learn/${i}: unknown simulator "${b.simulatorId}"`));
  });
  for (const id of c.simulators) if (!ctx.simulatorIds.has(id)) errors.push(at(`simulators: unknown simulator "${id}"`));

  // {{eq:id}} references anywhere in the chapter.
  for (const s of strings(c)) {
    for (const m of s.matchAll(EQ_REF)) if (!equations.has(m[1]!)) errors.push(at(`text reference {{eq:${m[1]}}} has no equation block`));
  }

  // Questions.
  c.quiz.forEach((qn) => validateQuestion(qn, at(`quiz/${qn.id}`), ctx, headings, errors));

  return errors;
}
