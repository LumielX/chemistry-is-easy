import 'server-only';
import katex from 'katex';
// Import the ESM build directly: `katex/contrib/mhchem` can resolve to the CJS build
// under some resolvers (Vitest does), which registers ce on a different KaTeX instance.
import 'katex/dist/contrib/mhchem.mjs';
import { toCe } from '@/lib/chemistry-engine/equation/toCe';
import type { ChemEquation } from '@/lib/chemistry-engine/equation/types';
import type { PracticeProblem, QuizQuestion, SolutionStep } from './types';

/**
 * Server-only inline-markup renderer (PLAN §3.6).
 *
 * Every text field becomes plain serialisable segments with maths and
 * chemical equations already rendered to HTML, so client components (quiz,
 * practice) can show them without KaTeX ever reaching the browser — the
 * lesson Physics is Easy learned the hard way (its D-011b).
 */

export type RichSegment =
  | { t: 'text'; v: string }
  | { t: 'b'; v: string }
  | { t: 'i'; v: string }
  | { t: 'code'; v: string }
  | { t: 'math'; html: string }
  | { t: 'chem'; html: string }
  | { t: 'link'; v: string; href: string };

export interface RichContext {
  /** Equation blocks of the current chapter, for `{{eq:id}}`. */
  equations?: ReadonlyMap<string, ChemEquation>;
}

const TOKEN = /\{\{eq:([\w-]+)\}\}|\$([^$]+)\$|\*\*([^*]+)\*\*|\*([^*\n]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

// htmlAndMathml: KaTeX hides its visual HTML from screen readers and exposes MathML instead (WCAG 1.1.1).
const KATEX_OPTIONS = { throwOnError: true, strict: false as const, trust: false, output: 'htmlAndMathml' as const };

// Fail the build loudly if mhchem is not registered, instead of printing the letters "ce".
// (With throwOnError, a missing \ce throws "Undefined control sequence"; the >ce< test covers older behaviour.)
const mhchemMissing = (() => {
  try {
    return katex.renderToString(String.raw`\ce{H2O}`, KATEX_OPTIONS).includes('>ce<');
  } catch {
    return true;
  }
})();
if (mhchemMissing) throw new Error('KaTeX mhchem extension is not registered — check the import in lib/content/rich-text.ts');

/** LaTeX (mhchem `\ce{}` allowed) to standalone HTML. */
export function renderMathHtml(latex: string, displayMode = false): string {
  try {
    return katex.renderToString(latex, { ...KATEX_OPTIONS, displayMode });
  } catch (e) {
    // Content is rendered at build time, so a typo fails the build instead of shipping red error text.
    throw new Error(`LaTeX error in "${latex}": ${(e as Error).message}`);
  }
}

export function renderEquationHtml(eq: ChemEquation, displayMode = true): string {
  return renderMathHtml(`\\ce{${toCe(eq)}}`, displayMode);
}

export function toRich(text: string, ctx: RichContext = {}): RichSegment[] {
  const out: RichSegment[] = [];
  let last = 0;
  TOKEN.lastIndex = 0;
  for (let m = TOKEN.exec(text); m !== null; m = TOKEN.exec(text)) {
    if (m.index > last) out.push({ t: 'text', v: text.slice(last, m.index) });
    const [, eqId, math, bold, italic, code, linkText, href] = m;
    if (eqId !== undefined) {
      const eq = ctx.equations?.get(eqId);
      if (!eq) throw new Error(`{{eq:${eqId}}} refers to an equation that does not exist`);
      out.push({ t: 'chem', html: renderEquationHtml(eq, false) });
    } else if (math !== undefined) out.push({ t: 'math', html: renderMathHtml(math) });
    else if (bold !== undefined) out.push({ t: 'b', v: bold });
    else if (italic !== undefined) out.push({ t: 'i', v: italic });
    else if (code !== undefined) out.push({ t: 'code', v: code });
    else if (linkText !== undefined && href !== undefined) out.push({ t: 'link', v: linkText, href });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: 'text', v: text.slice(last) });
  return out;
}

export interface RichSolutionStep {
  label: RichSegment[];
  detail?: RichSegment[];
  latexHtml?: string;
}

const prepareSteps = (steps: SolutionStep[], ctx: RichContext): RichSolutionStep[] =>
  steps.map((s) => ({
    label: toRich(s.label, ctx),
    detail: s.detail ? toRich(s.detail, ctx) : undefined,
    latexHtml: s.latex ? renderMathHtml(s.latex, true) : undefined,
  }));

/** A quiz question with every text field pre-rendered for the client. */
export type PreparedQuestion = QuizQuestion & {
  rich: {
    prompt: RichSegment[];
    explanation: RichSegment[];
    options?: RichSegment[][];
    whyWrong?: (RichSegment[] | undefined)[];
    given?: RichSegment[][];
    sampleAnswer?: RichSegment[];
    steps?: { prompt: RichSegment[]; hint?: RichSegment[] }[];
  };
};

export function prepareQuestion(q: QuizQuestion, ctx: RichContext = {}): PreparedQuestion {
  const r = (s: string) => toRich(s, ctx);
  const rich: PreparedQuestion['rich'] = { prompt: r(q.prompt), explanation: r(q.explanation) };
  if (q.type === 'mcq' || q.type === 'multi') {
    rich.options = q.options.map((o) => r(o.text));
    rich.whyWrong = q.options.map((o) => (o.whyWrong ? r(o.whyWrong) : undefined));
  }
  if (q.type === 'conceptual') rich.sampleAnswer = r(q.sampleAnswer);
  if (q.type === 'problem') {
    rich.given = q.given?.map(r);
    rich.steps = q.steps.map((s) => ({ prompt: r(s.prompt), hint: s.hint ? r(s.hint) : undefined }));
  }
  return { ...q, rich };
}

export const prepareQuiz = (questions: QuizQuestion[], ctx: RichContext = {}): PreparedQuestion[] =>
  questions.map((q) => prepareQuestion(q, ctx));

/** A practice problem with every text field pre-rendered for the client. */
export type PreparedProblem = Omit<PracticeProblem, 'solution'> & {
  rich: { prompt: RichSegment[]; given?: RichSegment[][]; hint?: RichSegment[]; answer: RichSegment[]; solution: RichSolutionStep[] };
};

export function preparePractice(problems: PracticeProblem[], ctx: RichContext = {}): PreparedProblem[] {
  return problems.map(({ solution, ...p }) => ({
    ...p,
    rich: {
      prompt: toRich(p.prompt, ctx),
      given: p.given?.map((g) => toRich(g, ctx)),
      hint: p.hint ? toRich(p.hint, ctx) : undefined,
      answer: toRich(p.answer, ctx),
      solution: prepareSteps(solution, ctx),
    },
  }));
}
