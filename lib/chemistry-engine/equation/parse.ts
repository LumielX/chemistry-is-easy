/**
 * Equation parser (PLAN §8.3, chapter 6). Reads what a learner types, e.g.
 * "2H2(g) + O2(g) -> 2H2O(l)" or "MnO4^- + Fe^2+ + H^+ → Mn^2+ + Fe^3+ + H2O".
 * Every error carries the index of the offending character in the original text.
 */
import { parseFormula, type ParseError } from '../formula/parse';
import type { Species, State } from './types';

export type ParsedEquation =
  | { ok: true; reactants: Species[]; products: Species[]; arrow: 'forward' | 'equilibrium' }
  | { ok: false; error: ParseError };

const ARROWS: [string, 'forward' | 'equilibrium'][] = [
  ['<=>', 'equilibrium'],
  ['⇌', 'equilibrium'],
  ['->', 'forward'],
  ['→', 'forward'],
  ['⟶', 'forward'],
];

const fail = (messageTh: string, index: number): ParsedEquation => ({ ok: false, error: { messageTh, index } });
const STATE_RE = /^\((s|l|g|aq)\)/;

/** Splits one side at the "+" signs that separate species (not the "+" of a charge). Returns [text, offset] pairs. */
function splitSide(side: string, base: number): [string, number][] {
  const parts: [string, number][] = [];
  let start = 0;
  for (let i = 0; i < side.length; i++) {
    if (side[i] !== '+') continue;
    // Part of a charge written after ^ (Fe^2+, H^+)?
    let j = i - 1;
    while (j >= 0 && /\d/.test(side[j]!)) j--;
    if (j >= 0 && side[j] === '^') continue;
    // Or a trailing charge (Na+, NH4+) followed by nothing, another "+", or a state.
    const rest = side.slice(i + 1).trimStart();
    if (i > start && side[i - 1] !== ' ' && (rest === '' || rest.startsWith('+') || STATE_RE.test(rest))) continue;
    parts.push([side.slice(start, i), base + start]);
    start = i + 1;
  }
  parts.push([side.slice(start), base + start]);
  return parts;
}

function parseSpecies(raw: string, offset: number): { ok: true; value: Species } | { ok: false; error: ParseError } {
  const lead = raw.length - raw.trimStart().length;
  let text = raw.trim();
  let at = offset + lead;
  if (!text) return { ok: false, error: { messageTh: 'มีเครื่องหมาย + โดยไม่มีสารอยู่ข้าง ๆ', index: Math.max(0, offset - 1) } };
  let coef = 1;
  const c = /^(\d+)\s*/.exec(text);
  if (c) {
    coef = Number(c[1]);
    if (coef === 0) return { ok: false, error: { messageTh: 'สัมประสิทธิ์เป็น 0 ไม่ได้', index: at } };
    text = text.slice(c[0].length);
    at += c[0].length;
  }
  let state: State | undefined;
  const s = /\((s|l|g|aq)\)\s*$/.exec(text);
  if (s) {
    state = s[1] as State;
    text = text.slice(0, s.index).trimEnd();
  }
  const f = parseFormula(text);
  if (!f.ok) return { ok: false, error: { messageTh: f.error.messageTh, index: at + f.error.index } };
  return { ok: true, value: { formula: f.value.normalized, coef, ...(state ? { state } : {}) } };
}

export function parseEquation(input: string): ParsedEquation {
  // "=" means a double bond inside a formula, so it is not accepted as an arrow.
  for (let i = 0; i < input.length; i++) {
    if (input[i] === '=' && !(input.slice(i - 1, i + 2) === '<=>')) {
      // "CH2=CH2": = directly between atoms is a double bond in a structural formula.
      if (/[A-Za-z0-9)]/.test(input[i - 1] ?? '') && /[A-Z(]/.test(input[i + 1] ?? ''))
        return fail('ไม่รับสูตรโครงสร้าง (เช่น CH2=CH2) ให้เขียนเป็นสูตรโมเลกุล เช่น C2H4', i);
      return fail('ใช้เครื่องหมาย = แทนลูกศรไม่ได้ เพราะในสูตรเคมี = หมายถึงพันธะคู่ ให้ใช้ -> หรือ → (หรือ <=> สำหรับปฏิกิริยาที่ผันกลับได้)', i);
    }
  }
  const found = ARROWS.map(([a, kind]) => ({ a, kind, at: input.indexOf(a) })).filter((x) => x.at >= 0);
  if (found.length === 0) return fail('ไม่พบลูกศร ให้เขียน -> หรือ → ระหว่างสารตั้งต้นกับผลิตภัณฑ์', input.length);
  const arrow = found.sort((x, y) => x.at - y.at)[0]!;
  const after = input.slice(arrow.at + arrow.a.length);
  if (ARROWS.some(([a]) => after.includes(a))) return fail('มีลูกศรมากกว่าหนึ่งอัน', arrow.at + arrow.a.length + Math.min(...ARROWS.map(([a]) => after.indexOf(a)).filter((k) => k >= 0)));
  const left = input.slice(0, arrow.at);
  if (!left.trim()) return fail('ยังไม่มีสารตั้งต้นทางซ้ายของลูกศร', 0);
  if (!after.trim()) return fail('ยังไม่มีผลิตภัณฑ์ทางขวาของลูกศร', input.length);

  const sides: Species[][] = [];
  for (const [side, base] of [[left, 0], [after, arrow.at + arrow.a.length]] as const) {
    const list: Species[] = [];
    for (const [part, at] of splitSide(side, base)) {
      const r = parseSpecies(part, at);
      if (!r.ok) return { ok: false, error: r.error };
      list.push(r.value);
    }
    sides.push(list);
  }
  return { ok: true, reactants: sides[0]!, products: sides[1]!, arrow: arrow.kind };
}
