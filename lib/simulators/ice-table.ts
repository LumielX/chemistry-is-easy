/**
 * Pure helpers for the ice-table simulator (PLAN §7.1 #20): equilibrium
 * concentrations from K, K from one measured concentration, and K of a
 * reaction made of several steps. Every result comes with the steps a learner
 * would write, as plain text (KaTeX is server-only).
 */
import { combineK, participants, reactionQuotient, solveEquilibrium, type IceRow } from '@/lib/chemistry-engine/equilibrium';
import type { ChemEquation } from '@/lib/chemistry-engine/equation/types';
import { checkBalance } from '@/lib/chemistry-engine/equation/check';
import { parseEquation } from '@/lib/chemistry-engine/equation/parse';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { fail, okResult, type Result } from '@/lib/chemistry-engine/result';

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = (n: number) => (n === 1 ? '' : String(n).replace(/./g, (c) => SUP[c] ?? c));

/** 3 significant figures, × 10ⁿ outside 0.001–9999. */
export function fmt(x: number): string {
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e-3 && a < 1e4) return Number(x.toPrecision(3)).toString().replace('-', '−');
  const [m, e] = x.toExponential(2).split('e');
  return `${m!.replace('-', '−')} × 10${sup(Number(e))}`;
}

const LOOSE_TERM = /^(\d*)\s*([A-Z][A-Za-z0-9]*)(?:\((s|l|g|aq)\))?$/;

/** Hypothetical species (A, B, C…) are not elements, so they are read by this simple rule: "2A(g) + B(g) <=> 2C(g)". */
function parseLoose(text: string): ChemEquation | null {
  const sides = text.split(/<=>|⇌/);
  if (sides.length !== 2) return null;
  const side = (t: string) =>
    t.split(' + ').map((raw) => {
      const m = LOOSE_TERM.exec(raw.trim());
      if (!m) return null;
      return { formula: m[2]!, coef: m[1] ? Number(m[1]) : 1, ...(m[3] ? { state: m[3] as 's' | 'l' | 'g' | 'aq' } : {}) };
    });
  const reactants = side(sides[0]!);
  const products = side(sides[1]!);
  if ([...reactants, ...products].some((x) => x === null || x.coef === 0)) return null;
  return { kind: 'chemical', reactants: reactants as NonNullable<(typeof reactants)[number]>[], products: products as NonNullable<(typeof products)[number]>[], arrow: 'equilibrium' };
}

export function toEquation(text: string): Result<ChemEquation> {
  const r = parseEquation(text);
  if (!r.ok) {
    const loose = parseLoose(text);
    // Only letters that are not element symbols fall back here; a real formula with a typo keeps its own message.
    return loose && /ไม่มีธาตุสัญลักษณ์/.test(r.error.messageTh) ? okResult(loose) : fail(r.error.messageTh);
  }
  if (r.arrow !== 'equilibrium') return fail('สมการสมดุลต้องใช้ลูกศรสองทาง ⇌ (พิมพ์ <=>)');
  const eq: ChemEquation = { kind: 'chemical', reactants: r.reactants, products: r.products, arrow: 'equilibrium' };
  if (!checkBalance(eq).balanced) return fail('สมการยังไม่ดุล ดุลสมการก่อน (บทที่ 6)');
  return okResult(eq);
}

/** "[HI]² ÷ ([H₂][I₂])" */
export function kExpression(eq: ChemEquation): string {
  const parts = participants(eq);
  const term = (p: { formula: string; nu: number }) => `[${prettyFormula(p.formula)}]${sup(Math.abs(p.nu))}`;
  const top = parts.filter((p) => p.nu > 0).map(term).join('') || '1';
  const bottomParts = parts.filter((p) => p.nu < 0).map(term);
  const bottom = bottomParts.join('');
  if (!bottomParts.length) return `K = ${top}`;
  return `K = ${top} ÷ ${bottomParts.length > 1 ? `(${bottom})` : bottom}`;
}

/** "(1.00 − x)²" style terms with the numbers put in. */
function substituted(eq: ChemEquation, ice: readonly IceRow[]): string {
  const parts = participants(eq);
  const term = (p: { formula: string; nu: number }) => {
    const row = ice.find((r) => r.species === p.formula)!;
    const change = `${p.nu > 0 ? '+' : '−'} ${Math.abs(p.nu) === 1 ? '' : Math.abs(p.nu)}x`;
    const inner = row.I === 0 ? `${p.nu > 0 ? '' : '−'}${Math.abs(p.nu) === 1 ? '' : Math.abs(p.nu)}x` : `${fmt(row.I)} ${change}`;
    return `(${inner})${sup(Math.abs(p.nu))}`;
  };
  const top = parts.filter((p) => p.nu > 0).map(term).join('') || '1';
  const bottom = parts.filter((p) => p.nu < 0).map(term).join('') || '1';
  return `${top} ÷ ${bottom}`;
}

export interface IceSolution {
  ice: IceRow[];
  K: number;
  x: number;
  steps: string[];
}

/** Equilibrium concentrations from K and initial concentrations. */
export function iceFromK(eq: ChemEquation, K: number, initial: Record<string, number>): Result<IceSolution> {
  const r = solveEquilibrium(eq, K, initial);
  if (!r.ok) return fail(r.reasonTh);
  const dir = r.extent >= 0 ? 'ไปข้างหน้า (x เป็นบวก)' : 'ย้อนกลับ (x ติดลบ)';
  return okResult({
    ice: r.ice,
    K,
    x: r.extent,
    steps: [
      `เขียนนิพจน์: ${kExpression(eq)}`,
      'ตั้งตาราง ICE: ความเข้มข้นเริ่มต้น (I) การเปลี่ยนแปลงตามสัมประสิทธิ์ (C) และที่สมดุล (E)',
      `แทนค่า: ${fmt(K)} = ${substituted(eq, r.ice)}`,
      `แก้สมการได้ x = ${fmt(r.extent)} mol/dm³ ปฏิกิริยาเกิด${dir} เลือกค่า x ที่ทำให้ความเข้มข้นทุกตัวไม่ติดลบ`,
      `ความเข้มข้นที่สมดุล: ${r.ice.map((row) => `[${prettyFormula(row.species)}] = ${fmt(row.E)}`).join(', ')} mol/dm³`,
    ],
  });
}

/** K from initial concentrations and the measured equilibrium concentration of one species. */
export function kFromMeasurement(eq: ChemEquation, initial: Record<string, number>, species: string, atEquilibrium: number): Result<IceSolution> {
  const parts = participants(eq);
  const p = parts.find((q) => q.formula === species);
  if (!p) return fail(`${prettyFormula(species)} ไม่อยู่ในนิพจน์ K (ของแข็งและของเหลวไม่นับ)`);
  if (!(atEquilibrium > 0)) return fail('ความเข้มข้นที่สมดุลต้องมากกว่า 0');
  const x = (atEquilibrium - (initial[species] ?? 0)) / p.nu;
  const ice: IceRow[] = parts.map((q) => {
    const I = initial[q.formula] ?? 0;
    return { species: q.formula, I, C: `${q.nu > 0 ? '+' : '−'}${Math.abs(q.nu) === 1 ? '' : Math.abs(q.nu)}x`, E: I + q.nu * x };
  });
  const bad = ice.find((row) => !(row.E > 0));
  if (bad) return fail(`ได้ [${prettyFormula(bad.species)}] ที่สมดุล = ${fmt(bad.E)} ซึ่งเป็นไปไม่ได้ ตรวจค่าที่ใส่อีกครั้ง`);
  const conc = Object.fromEntries(ice.map((row) => [row.species, row.E]));
  const K = reactionQuotient(eq, conc);
  return okResult({
    ice,
    K,
    x,
    steps: [
      `เขียนนิพจน์: ${kExpression(eq)}`,
      `จาก [${prettyFormula(species)}] เปลี่ยนจาก ${fmt(initial[species] ?? 0)} เป็น ${fmt(atEquilibrium)}: ${p.nu > 0 ? '+' : '−'}${Math.abs(p.nu) === 1 ? '' : Math.abs(p.nu)}x = ${fmt(atEquilibrium - (initial[species] ?? 0))} จึงได้ x = ${fmt(x)}`,
      `ความเข้มข้นที่สมดุล: ${ice.map((row) => `[${prettyFormula(row.species)}] = ${fmt(row.E)}`).join(', ')} mol/dm³`,
      `แทนค่าในนิพจน์ได้ K = ${fmt(K)}`,
    ],
  });
}

export interface KStep {
  equation: string;
  K: number;
  factor: number;
  reversed: boolean;
}

/** K of the overall reaction, with one line per step. */
export function combineSteps(steps: readonly KStep[]): Result<{ K: number; lines: string[] }> {
  if (!steps.length) return fail('ต้องมีอย่างน้อย 1 ขั้น');
  if (steps.some((s) => !(s.K > 0))) return fail('K ของทุกขั้นต้องมากกว่า 0');
  if (steps.some((s) => !(s.factor > 0))) return fail('ตัวคูณสมการต้องมากกว่า 0');
  const lines = steps.map((s) => {
    const k = s.reversed ? 1 / s.K : s.K;
    const v = k ** s.factor;
    const how = [s.reversed ? `กลับสมการ: 1 ÷ ${fmt(s.K)}` : `K = ${fmt(s.K)}`, s.factor !== 1 ? `คูณสมการด้วย ${s.factor}: ยกกำลัง ${s.factor}` : ''].filter(Boolean).join(' · ');
    return `${s.equation}: ${how} → ${fmt(v)}`;
  });
  const K = combineK(steps);
  lines.push(`รวมสมการ: คูณค่า K ของทุกขั้น ได้ K = ${fmt(K)}`);
  return okResult({ K, lines });
}

export interface IcePreset {
  id: string;
  label: string;
  note: string;
  equation: string;
  K: number;
  initial: Record<string, string>;
  measured: { species: string; value: string };
  steps: { equation: string; K: string; factor: number; reversed: boolean }[];
}

/**
 * Real systems use K from the sources in data/equilibria.ts (D-023); the multi-step examples use Saylor §15.2
 * (N₂ + O₂ ⇌ 2NO, K = 2.0 × 10⁻²⁵ and 2NO + O₂ ⇌ 2NO₂, K = 6.4 × 10⁹; N₂ + 3H₂ ⇌ 2NH₃, K = 0.118 at 745 K).
 * The hypothetical systems (D-008) use letters that are not real substances and made-up K.
 */
export const ICE_PRESETS: readonly IcePreset[] = [
  {
    id: 'n2o4',
    label: 'N₂O₄ ⇌ 2NO₂ ที่ 25 °C',
    note: 'K = 6.53 × 10⁻³ (Saylor 15.2)',
    equation: 'N2O4(g) <=> 2NO2(g)',
    K: 6.53e-3,
    initial: { N2O4: '0.0500', NO2: '0' },
    measured: { species: 'NO2', value: '0.0165' },
    steps: [
      { equation: 'N₂(g) + O₂(g) ⇌ 2NO(g)', K: '2.0e-25', factor: 1, reversed: false },
      { equation: '2NO(g) + O₂(g) ⇌ 2NO₂(g)', K: '6.4e9', factor: 1, reversed: false },
    ],
  },
  {
    id: 'hydrogen-iodide',
    label: 'H₂ + I₂ ⇌ 2HI ที่ 700 K',
    note: 'K = 54 (Chemguide)',
    equation: 'H2(g) + I2(g) <=> 2HI(g)',
    K: 54,
    initial: { H2: '1.00', I2: '1.00', HI: '0' },
    measured: { species: 'HI', value: '1.57' },
    steps: [{ equation: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g) ที่ 745 K', K: '0.118', factor: 0.5, reversed: true }],
  },
  {
    id: 'hyp-forward',
    label: 'สารสมมุติ A + B ⇌ 2C',
    note: 'ค่าสมมุติ เริ่มจากสารตั้งต้น',
    equation: 'A(g) + B(g) <=> 2C(g)',
    K: 49,
    initial: { A: '1.00', B: '1.00', C: '0' },
    measured: { species: 'C', value: '1.556' },
    steps: [
      { equation: 'A(g) + B(g) ⇌ 2C(g)', K: '49', factor: 0.5, reversed: false },
      { equation: 'C(g) ⇌ D(g)', K: '2', factor: 1, reversed: false },
    ],
  },
  {
    id: 'hyp-reverse',
    label: 'สารสมมุติ 2D ⇌ E (เริ่มจากผลิตภัณฑ์)',
    note: 'ค่าสมมุติ ปฏิกิริยาเกิดย้อนกลับ',
    equation: '2D(g) <=> E(g)',
    K: 0.25,
    initial: { D: '0', E: '0.50' },
    measured: { species: 'D', value: '0.732' },
    steps: [
      { equation: '2D(g) ⇌ E(g)', K: '0.25', factor: 1, reversed: true },
      { equation: 'D(g) ⇌ F(g)', K: '3', factor: 2, reversed: false },
    ],
  },
];
