/**
 * Reaction enthalpy estimated from average bond energies (chapter 3):
 * ΔH ≈ Σ(bonds broken) − Σ(bonds formed), in kJ/mol. An estimate, never a
 * measured value: the simulator and lesson say so.
 */
import { fail, okResult, type Result } from './result';

export interface BondCount {
  /** "A-B", "A=B" or "A#B" (triple); either atom order is accepted. */
  bond: string;
  count: number;
}

/** "Cl-H" and "H-Cl" are the same bond. */
function lookup(table: Readonly<Record<string, number>>, bond: string): number | undefined {
  if (table[bond] !== undefined) return table[bond];
  const m = /^([A-Z][a-z]?)([-=#])([A-Z][a-z]?)$/.exec(bond);
  return m ? table[`${m[3]}${m[2]}${m[1]}`] : undefined;
}

function sum(list: readonly BondCount[], table: Readonly<Record<string, number>>): Result<number> {
  let total = 0;
  for (const b of list) {
    if (!Number.isInteger(b.count) || b.count < 1) return fail(`จำนวนพันธะ ${b.bond} ต้องเป็นจำนวนเต็มบวก`);
    const e = lookup(table, b.bond);
    if (e === undefined) return fail(`ไม่มีค่าพลังงานพันธะ ${b.bond} ในตารางที่ใช้`);
    total += e * b.count;
  }
  return okResult(total);
}

export function enthalpyFromBonds(
  broken: readonly BondCount[],
  formed: readonly BondCount[],
  table: Readonly<Record<string, number>>,
): Result<{ deltaH: number; broken: number; formed: number }> {
  const b = sum(broken, table);
  if (!b.ok) return b;
  const f = sum(formed, table);
  if (!f.ok) return f;
  return okResult({ deltaH: b.value - f.value, broken: b.value, formed: f.value });
}
