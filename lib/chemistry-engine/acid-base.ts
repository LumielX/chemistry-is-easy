/**
 * Chapter 10: pH from an exact charge balance, monoprotic only (PLAN §7.1
 * #21–23). Water's own ionization is always included, so an acid never gives
 * pH > 7 and 1.0 × 10⁻⁸ M HCl gives pH 6.98. Kw = 1.0 × 10⁻¹⁴ at 25 °C as in
 * the curriculum.
 *
 * Every mixture is written with four kinds of species: a strong acid adds an
 * anion c; a strong base adds a cation c; a weak acid HA (total c) adds
 * [A⁻] = c·Ka/(Ka + [H⁺]); a weak base B (total c) adds [BH⁺] = c·Kb·[H⁺]/(Kw + Kb·[H⁺]).
 * A weak acid with its sodium salt (a buffer, or a titration part-way) is a
 * weak acid of the total concentration plus a strong base of the salt's.
 */
import { CONSTANTS } from './data/constants';
import { fail, okResult, type Result } from './result';

export const KW = CONSTANTS.KW_25C.value;
/** Below this the course does not go (PLAN §7.1 #21). */
export const MIN_CONCENTRATION = 1e-8;
/** The √(Ka·C) shortcut is accepted when at most this percent ionizes. */
export const APPROX_LIMIT_PERCENT = 5;

export type AcidBaseKind = 'strong-acid' | 'strong-base' | 'weak-acid' | 'weak-base';
export interface AcidBaseSpecies {
  kind: AcidBaseKind;
  /** mol/dm³ */
  c: number;
  /** Ka for a weak acid, Kb for a weak base. */
  K?: number;
}

export interface PHResult {
  pH: number;
  h: number;
  oh: number;
  /** Single species only. */
  percentIonization?: number;
  /** Single weak species only: the √(K·C) shortcut and whether it is acceptable (≤ 5 % ionized). */
  approxPH?: number;
  approxValid?: boolean;
}

function validate(species: readonly AcidBaseSpecies[]): string | null {
  for (const s of species) {
    if (!Number.isFinite(s.c) || s.c < 0) return 'ความเข้มข้นต้องเป็นจำนวนที่ไม่ติดลบ';
    if (s.c > 0 && s.c < MIN_CONCENTRATION) return 'ความเข้มข้นต่ำกว่า 1 × 10⁻⁸ mol/dm³ อยู่นอกขอบเขตของเครื่องนี้';
    if ((s.kind === 'weak-acid' || s.kind === 'weak-base') && !(s.K! > 0)) return 'กรดอ่อนและเบสอ่อนต้องมีค่า Ka หรือ Kb';
  }
  return null;
}

/** Positive minus negative charge (excluding OH⁻ and H⁺ themselves) at a given [H⁺]. */
function chargeExcess(species: readonly AcidBaseSpecies[], h: number): number {
  let net = 0;
  for (const s of species) {
    switch (s.kind) {
      case 'strong-acid':
        net -= s.c;
        break;
      case 'strong-base':
        net += s.c;
        break;
      case 'weak-acid':
        net -= (s.c * s.K!) / (s.K! + h);
        break;
      case 'weak-base':
        net += (s.c * s.K! * h) / (KW + s.K! * h);
        break;
    }
  }
  return net;
}

/** [H⁺] from the charge balance [H⁺] + cations = [OH⁻] + anions, by bisection on log₁₀[H⁺] for pH −1 … 15. */
function solveH(species: readonly AcidBaseSpecies[]): number | null {
  const f = (x: number) => {
    const h = 10 ** x;
    return h + chargeExcess(species, h) - KW / h;
  };
  let lo = -15;
  let hi = 1;
  if (f(lo) > 0 || f(hi) < 0) return null;
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    if (f(m) < 0) lo = m;
    else hi = m;
  }
  return 10 ** ((lo + hi) / 2);
}

export function solvePH(species: readonly AcidBaseSpecies[]): Result<PHResult> {
  const bad = validate(species);
  if (bad) return fail(bad);
  const h = solveH(species);
  if (h === null) return fail('pH อยู่นอกช่วง −1 ถึง 15 ที่เครื่องนี้คำนวณได้');
  const out: PHResult = { pH: -Math.log10(h), h, oh: KW / h };
  if (species.length === 1 && species[0]!.c > 0) {
    const s = species[0]!;
    if (s.kind === 'strong-acid' || s.kind === 'strong-base') out.percentIonization = 100;
    else if (s.kind === 'weak-acid') {
      out.percentIonization = (100 * s.K!) / (s.K! + h);
      const ha = Math.sqrt(s.K! * s.c);
      out.approxPH = -Math.log10(ha);
      out.approxValid = (100 * ha) / s.c <= APPROX_LIMIT_PERCENT;
    } else {
      out.percentIonization = (100 * s.K! * h) / (KW + s.K! * h);
      const oha = Math.sqrt(s.K! * s.c);
      out.approxPH = 14 + Math.log10(oha);
      out.approxValid = (100 * oha) / s.c <= APPROX_LIMIT_PERCENT;
    }
  }
  return okResult(out);
}

/** Volume of titrant (cm³) that exactly reacts with the analyte, 1 : 1 (monoprotic). */
export function equivalenceVolume(analyte: AcidBaseSpecies & { volumeCm3: number }, titrant: AcidBaseSpecies): number {
  return (analyte.c * analyte.volumeCm3) / titrant.c;
}

/** pH after each addition of titrant (0, step, 2·step … max), both solutions diluted into the total volume. */
export function titrationCurve(analyte: AcidBaseSpecies & { volumeCm3: number }, titrant: AcidBaseSpecies, maxVolumeCm3: number, stepCm3: number): { v: number; pH: number }[] {
  const out: { v: number; pH: number }[] = [];
  const n = Math.round(maxVolumeCm3 / stepCm3);
  for (let i = 0; i <= n; i++) {
    const v = Math.min(maxVolumeCm3, i * stepCm3);
    const total = analyte.volumeCm3 + v;
    const mix: AcidBaseSpecies[] = [
      { kind: analyte.kind, c: (analyte.c * analyte.volumeCm3) / total, ...(analyte.K ? { K: analyte.K } : {}) },
      ...(v > 0 ? [{ kind: titrant.kind, c: (titrant.c * v) / total, ...(titrant.K ? { K: titrant.K } : {}) }] : []),
    ];
    // Dilution never pushes a real solution below the course limit in a way that matters; skip the check here.
    const h = solveH(mix);
    if (h !== null) out.push({ v, pH: -Math.log10(h) });
  }
  return out;
}
