/**
 * Content schema for Chemistry is Easy (PLAN §3.4).
 *
 * Every chapter is a plain data object matching `Chapter`; it imports nothing
 * from React. `lib/content/validate.ts` checks what types cannot — dangling
 * references, unbalanced equations, quiz answers the engine disagrees with,
 * and sources that break the citation rules.
 *
 * Text fields accept a small inline markup handled by `lib/content/rich-text.ts`:
 *   **bold**  *italic*  `code`  $LaTeX$ (incl. $\ce{...}$)  [text](/link)  {{eq:<equation id>}}
 */
import type { ChemEquation } from '@/lib/chemistry-engine/equation/types';
import type { Strand } from '@/lib/theme/tokens';

export type { Strand } from '@/lib/theme/tokens';
export type Grade = 'm4' | 'm5' | 'm6';
/** 1 = พื้นฐาน, 2 = ปานกลาง, 3 = ท้าทาย */
export type Difficulty = 1 | 2 | 3;

/** GHS hazard pictograms (UN GHS). Names and meanings live in lib/chemistry-engine/data/ghs.ts. */
export type GhsCode = 'GHS01' | 'GHS02' | 'GHS03' | 'GHS04' | 'GHS05' | 'GHS06' | 'GHS07' | 'GHS08' | 'GHS09';

/**
 * A citation. Web pages must have been opened and read (`accessed`). Books are
 * cited at chapter level only — never a page number that was not seen.
 */
export type Source =
  | { kind: 'web'; title: string; publisher: string; url: string; accessed: string; detail?: string }
  | { kind: 'book'; title: string; publisher: string; year?: number; chapterRef: string };

export interface FormulaVariable {
  /** LaTeX for the symbol, e.g. `c_1`. */
  symbol: string;
  meaning: string;
  /** Plain-text unit, e.g. "mol/dm³"; "–" for dimensionless. */
  unit: string;
  note?: string;
}

export interface Formula {
  id: string;
  name: string;
  latex: string;
  variables: FormulaVariable[];
  conditions?: string[];
  note?: string;
}

export interface SolutionStep {
  label: string;
  detail?: string;
  latex?: string;
}

export interface FigureSpec {
  id: string;
  props?: Record<string, string | number | boolean>;
}

/** `supplement` = beyond the curriculum; rendered with the label "เสริม: นอกหลักสูตร" (DECISIONS D-007). */
export type CalloutVariant = 'tip' | 'warning' | 'insight' | 'fact' | 'mistake' | 'supplement';

export type Block =
  | { kind: 'heading'; id: string; text: string; level?: 2 | 3 }
  | { kind: 'text'; text: string }
  | { kind: 'lead'; text: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'definition'; term: string; text: string }
  | { kind: 'formula'; formula: Formula }
  | { kind: 'formulaRef'; id: string; note?: string }
  | { kind: 'math'; latex: string; caption?: string }
  | { kind: 'equation'; id: string; equation: ChemEquation; caption?: string }
  | { kind: 'safety'; hazards: GhsCode[]; title?: string; text: string }
  | {
      kind: 'example';
      title: string;
      problem: string;
      given?: string[];
      steps: SolutionStep[];
      answer: string;
      insight?: string;
    }
  | { kind: 'callout'; variant: CalloutVariant; title?: string; text: string }
  | { kind: 'table'; caption?: string; headers: string[]; rows: string[][] }
  | { kind: 'figure'; figure: FigureSpec; caption?: string }
  | { kind: 'simulator'; simulatorId: string; title?: string; note?: string }
  | { kind: 'compare'; title?: string; left: { title: string; items: string[] }; right: { title: string; items: string[] } }
  | { kind: 'steps'; title?: string; steps: { title: string; text: string }[] };

export interface PracticeProblem {
  id: string;
  prompt: string;
  given?: string[];
  hint?: string;
  solution: SolutionStep[];
  answer: string;
  difficulty: Difficulty;
}

export interface Application {
  title: string;
  text: string;
  icon?: string;
}

export interface FurtherReading {
  title: string;
  detail: string;
  url?: string;
}

/**
 * Recomputes an answer with the chemistry engine so the answer key cannot
 * drift from the maths the site teaches. `fn` names an entry in
 * lib/chemistry-engine/checks.ts.
 */
export interface Check {
  fn: string;
  args: Record<string, number | string>;
}

interface QuestionBase {
  id: string;
  prompt: string;
  /** Always required: a wrong answer with no explanation teaches nothing. */
  explanation: string;
  /** Heading id in the chapter to send the learner back to. */
  anchor?: string;
  /** Short topic label used by the review plan. */
  topic: string;
  difficulty: Difficulty;
  points?: number;
}

export interface ChoiceOption {
  text: string;
  correct?: true;
  /** Required on every wrong option: why a student might pick it, and why it is wrong. */
  whyWrong?: string;
  /** Numeric value of the option, for MCQs whose answer is checked by the engine. */
  value?: number;
}

export interface MCQQuestion extends QuestionBase {
  type: 'mcq';
  options: ChoiceOption[];
  check?: Check;
}

export interface MultiQuestion extends QuestionBase {
  type: 'multi';
  options: ChoiceOption[];
}

export interface TrueFalseQuestion extends QuestionBase {
  type: 'truefalse';
  correct: boolean;
}

export interface NumericalQuestion extends QuestionBase {
  type: 'numerical';
  answer: number;
  unit: string;
  /** Relative tolerance (0.02 = ±2%). */
  tolerance: number;
  /**
   * When set, the typed answer must have exactly this many significant figures
   * ("2" and "2.000" are wrong when 2.0 is expected). Use for questions about
   * recording results; the validator requires it whenever `check` is roundSigFigs.
   */
  sigFigs?: number;
  check?: Check;
}

/** Self-assessed against a sample answer; never counted in the score (brief §2.6). */
export interface ConceptualQuestion extends QuestionBase {
  type: 'conceptual';
  keywords: string[];
  sampleAnswer: string;
  scored: false;
}

export interface ProblemStep {
  prompt: string;
  answer: number;
  unit: string;
  tolerance: number;
  /**
   * When set, the typed answer must have exactly this many significant figures
   * ("2" and "2.000" are wrong when 2.0 is expected). Use for questions about
   * recording results; the validator requires it whenever `check` is roundSigFigs.
   */
  sigFigs?: number;
  hint?: string;
  check?: Check;
}

export interface ProblemQuestion extends QuestionBase {
  type: 'problem';
  given?: string[];
  steps: ProblemStep[];
}

export type QuizQuestion =
  | MCQQuestion
  | MultiQuestion
  | TrueFalseQuestion
  | NumericalQuestion
  | ConceptualQuestion
  | ProblemQuestion;

export type QuestionType = QuizQuestion['type'];

export interface Chapter {
  /** Stable id, e.g. "m4-01". Progress storage keys on it — never change it. */
  id: string;
  grade: Grade;
  /** Chapter number in the course (1–14). */
  number: number;
  slug: string;
  title: string;
  titleEn: string;
  tagline: string;
  strand: Strand;
  estimatedMinutes: number;
  difficulty: Difficulty;
  objectives: string[];
  prerequisites?: string[];
  learn: Block[];
  formulas: Formula[];
  simulators: string[];
  practice: PracticeProblem[];
  quiz: QuizQuestion[];
  applications: Application[];
  importance: string;
  funFacts: string[];
  furtherReading: FurtherReading[];
  sources: Source[];
  keywords: string[];
}
