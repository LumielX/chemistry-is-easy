/**
 * Pure helpers for the le-chatelier simulator (PLAN §7.1 #19). A change is
 * applied to a system at equilibrium; Q is compared with K to give the
 * direction, and the new equilibrium comes from the ICE solver. Temperature
 * uses only the K values the source gives at stated temperatures; with no
 * value for the new temperature the simulator shows the direction only
 * (no van 't Hoff). The curve between the two equilibria is a picture of the
 * trend, not a real rate.
 */
import { participants, reactionQuotient, shiftDirection, solveEquilibrium } from '@/lib/chemistry-engine/equilibrium';
import type { EquilibriumSystem } from '@/lib/chemistry-engine/data/equilibria';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { fail, okResult, type Result } from '@/lib/chemistry-engine/result';

export type Direction = 'forward' | 'reverse' | 'none';
export const DIRECTION_TH: Record<Direction, string> = {
  forward: 'สมดุลเลื่อนไปทางขวา (ไปทางผลิตภัณฑ์)',
  reverse: 'สมดุลเลื่อนไปทางซ้าย (ไปทางสารตั้งต้น)',
  none: 'สมดุลไม่เลื่อน',
};
export const ARROW: Record<Direction, string> = { forward: '→', reverse: '←', none: '⇌' };

export type Change =
  | { kind: 'add'; species: string; amount: number }
  | { kind: 'remove'; species: string; fraction: number }
  | { kind: 'volume'; factor: number }
  | { kind: 'temperature'; T: number }
  | { kind: 'catalyst' };

export interface EqState {
  T: number;
  K: number;
  conc: Record<string, number>;
}

/** The system's starting mixture brought to equilibrium at its start temperature (default: the first listed). */
export function initialState(sys: EquilibriumSystem): Result<EqState> {
  const { T, K } = sys.ks.find((k) => k.T === sys.startT) ?? sys.ks[0]!;
  const r = solveEquilibrium(sys.equation, K, sys.start);
  if (!r.ok) return fail(r.reasonTh);
  return okResult({ T, K, conc: r.conc });
}

/** Gas moles on each side (for explaining volume changes). */
export function gasMoles(sys: EquilibriumSystem): { left: number; right: number } {
  const e = sys.equation as Extract<EquilibriumSystem['equation'], { kind: 'chemical' | 'organic' }>;
  const sum = (side: typeof e.reactants) => side.filter((s) => s.state === 'g').reduce((t, s) => t + (s.coef ?? 1), 0);
  return { left: sum(e.reactants), right: sum(e.products) };
}

export interface ChangeOutcome {
  /** Concentrations just after the change, before the system responds. */
  disturbed: Record<string, number>;
  Q: number;
  K: number;
  T: number;
  direction: Direction;
  /** null when the new state cannot be computed (temperature with no sourced K). */
  next: Record<string, number> | null;
  explanationTh: string;
}

export function applyChange(sys: EquilibriumSystem, s: EqState, change: Change): Result<ChangeOutcome> {
  const parts = participants(sys.equation);
  const disturbed = { ...s.conc };
  let K = s.K;
  let T = s.T;
  let why = '';
  switch (change.kind) {
    case 'add': {
      if (!parts.some((p) => p.formula === change.species)) return fail(`${prettyFormula(change.species)} ไม่อยู่ในนิพจน์ K`);
      if (!(change.amount > 0)) return fail('ปริมาณที่เติมต้องมากกว่า 0');
      disturbed[change.species] = (disturbed[change.species] ?? 0) + change.amount;
      why = `เติม ${prettyFormula(change.species)} ทำให้ Q เปลี่ยน ระบบจึงใช้ ${prettyFormula(change.species)} ที่เติมเข้ามาบางส่วน`;
      break;
    }
    case 'remove': {
      if (!parts.some((p) => p.formula === change.species)) return fail(`${prettyFormula(change.species)} ไม่อยู่ในนิพจน์ K`);
      if (!(change.fraction > 0 && change.fraction < 1)) return fail('สัดส่วนที่ดึงออกต้องอยู่ระหว่าง 0 ถึง 1');
      disturbed[change.species] = (disturbed[change.species] ?? 0) * (1 - change.fraction);
      why = `ดึง ${prettyFormula(change.species)} ออก ระบบจึงสร้าง ${prettyFormula(change.species)} ขึ้นมาทดแทนบางส่วน`;
      break;
    }
    case 'volume': {
      if (!(change.factor > 0) || change.factor === 1) return fail('ตัวคูณปริมาตรต้องมากกว่า 0 และไม่เท่ากับ 1');
      for (const p of parts) disturbed[p.formula] = (disturbed[p.formula] ?? 0) / change.factor;
      const { left, right } = gasMoles(sys);
      const smaller = change.factor < 1;
      why =
        left === right
          ? `จำนวนโมลแก๊สทั้งสองข้างเท่ากัน (${left} = ${right}) การ${smaller ? 'ลด' : 'เพิ่ม'}ปริมาตรจึงไม่ทำให้สมดุลเลื่อน`
          : `${smaller ? 'ลดปริมาตร (ความดันเพิ่ม)' : 'เพิ่มปริมาตร (ความดันลด)'} ระบบเลื่อนไปทางที่มีจำนวนโมลแก๊ส${smaller ? 'น้อย' : 'มาก'}กว่า (ซ้าย ${left} : ขวา ${right})`;
      break;
    }
    case 'temperature': {
      const listed = sys.ks.find((k) => k.T === change.T);
      const hotter = change.T > s.T;
      const favoured: Direction = (sys.deltaH === 'endothermic') === hotter ? 'forward' : 'reverse';
      const heatWord = sys.deltaH === 'endothermic' ? 'ดูดความร้อน' : 'คายความร้อน';
      why = `ปฏิกิริยาไปข้างหน้า${heatWord} ${hotter ? 'เพิ่ม' : 'ลด'}อุณหภูมิจึงทำให้สมดุลเลื่อนไปทาง${favoured === 'forward' ? 'ขวา' : 'ซ้าย'} และค่า K เปลี่ยน`;
      if (!listed) {
        return okResult({ disturbed, Q: reactionQuotient(sys.equation, disturbed), K: Number.NaN, T: change.T, direction: favoured, next: null, explanationTh: `${why} (แหล่งไม่ได้ให้ค่า K ที่ ${change.T} K จึงบอกได้เพียงทิศทาง)` });
      }
      K = listed.K;
      T = listed.T;
      break;
    }
    case 'catalyst':
      return okResult({
        disturbed,
        Q: reactionQuotient(sys.equation, disturbed),
        K,
        T,
        direction: 'none',
        next: { ...s.conc },
        explanationTh: 'ตัวเร่งปฏิกิริยาเร่งทั้งปฏิกิริยาไปข้างหน้าและย้อนกลับเท่า ๆ กัน จึงถึงสมดุลเร็วขึ้น แต่ไม่ทำให้สมดุลเลื่อนและไม่เปลี่ยน K',
      });
  }
  const Q = reactionQuotient(sys.equation, disturbed);
  const direction = shiftDirection(Q, K);
  const r = solveEquilibrium(sys.equation, K, disturbed);
  if (!r.ok) return fail(r.reasonTh);
  const cmp = direction === 'forward' ? 'Q < K' : direction === 'reverse' ? 'Q > K' : 'Q = K';
  return okResult({ disturbed, Q, K, T, direction, next: r.conc, explanationTh: `${why} · ${cmp} ${DIRECTION_TH[direction]}` });
}

/**
 * Concentration–time picture: flat before the change at t = 1, a jump, then an
 * exponential approach to the new equilibrium. The time scale is arbitrary.
 */
export function trendCurve(before: number, disturbed: number, after: number, points = 60): [number, number][] {
  const out: [number, number][] = [
    [0, before],
    [1, before],
    [1, disturbed],
  ];
  for (let i = 1; i <= points; i++) {
    const t = (5 * i) / points;
    out.push([1 + t, after + (disturbed - after) * Math.exp(-1.5 * t)]);
  }
  return out;
}
