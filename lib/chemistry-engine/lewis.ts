/**
 * Electron bookkeeping for Lewis structures (chapter 3): valence electrons of
 * main-group atoms, totals for molecules and ions, and formal charge.
 * Shapes and polarity live with the molecule data (see data/molecules.ts).
 */
import { ELEMENT_BY_SYMBOL } from './data/elements';
import type { Molecule, ShapeKey } from './data/molecules';
import { parseFormula } from './formula/parse';
import { fail, okResult, type Result } from './result';

/** Valence electrons of a main-group atom: groups 1–2 → group, 13–18 → group − 10, He → 2. Null otherwise. */
export function valenceElectrons(symbol: string): number | null {
  const e = ELEMENT_BY_SYMBOL.get(symbol);
  if (!e || e.group === null) return null;
  if (symbol === 'He') return 2;
  if (e.group <= 2) return e.group;
  if (e.group >= 13) return e.group - 10;
  return null;
}

/** Total valence electrons of a formula, e.g. "CO3^2-" → 24 (the charge adds or removes electrons). */
export function valenceElectronTotal(formula: string): Result<number> {
  const p = parseFormula(formula);
  if (!p.ok) return fail(p.error.messageTh);
  let total = 0;
  for (const [sym, n] of Object.entries(p.value.counts)) {
    const v = valenceElectrons(sym);
    if (v === null) return fail(`นับเวเลนซ์อิเล็กตรอนของ ${sym} ด้วยวิธีนี้ไม่ได้ (ใช้ได้กับธาตุหมู่หลักเท่านั้น)`);
    total += v * n;
  }
  return okResult(total - p.value.charge);
}

/** Formal charge = valence electrons − lone-pair electrons − (bonding electrons ÷ 2). */
export function formalCharge(a: { valence: number; loneElectrons: number; bondingElectrons: number }): number {
  return a.valence - a.loneElectrons - a.bondingElectrons / 2;
}

/** Formal charge of every atom in a structure (supplementary in this course, DECISIONS D-015). */
export function formalCharges(m: Pick<Molecule, 'atoms' | 'bonds'>): number[] {
  return m.atoms.map((a, i) => {
    const bonding = m.bonds.filter((b) => b.a === i || b.b === i).reduce((n, b) => n + 2 * b.order, 0);
    return formalCharge({ valence: valenceElectrons(a.symbol) ?? 0, loneElectrons: 2 * a.lonePairs, bondingElectrons: bonding });
  });
}

/**
 * VSEPR: electron groups and lone pairs on the central atom → shape
 * (docs/research/ch03.md T7: rows from CK-12 9.14/9.15, angles as those pages and Averill 9.2 give them).
 * A multiple bond counts as one group (Ball 9.7).
 */
export const SHAPES: Record<ShapeKey, { th: string; en: string; electronGeometryTh: string; idealAngle: string }> = {
  linear: { th: 'เส้นตรง', en: 'linear', electronGeometryTh: 'เส้นตรง', idealAngle: '180°' },
  'trigonal-planar': { th: 'สามเหลี่ยมแบนราบ', en: 'trigonal planar', electronGeometryTh: 'สามเหลี่ยมแบนราบ', idealAngle: '120°' },
  bent: { th: 'มุมงอ', en: 'bent', electronGeometryTh: 'สามเหลี่ยมแบนราบหรือทรงสี่หน้า', idealAngle: 'น้อยกว่า 120° หรือ 109.5°' },
  tetrahedral: { th: 'ทรงสี่หน้า', en: 'tetrahedral', electronGeometryTh: 'ทรงสี่หน้า', idealAngle: '109.5°' },
  'trigonal-pyramidal': { th: 'พีระมิดฐานสามเหลี่ยม', en: 'trigonal pyramidal', electronGeometryTh: 'ทรงสี่หน้า', idealAngle: 'น้อยกว่า 109.5°' },
  'trigonal-bipyramidal': { th: 'พีระมิดคู่ฐานสามเหลี่ยม', en: 'trigonal bipyramidal', electronGeometryTh: 'พีระมิดคู่ฐานสามเหลี่ยม', idealAngle: '90° และ 120°' },
  seesaw: { th: 'ทรงกระดานหก', en: 'seesaw', electronGeometryTh: 'พีระมิดคู่ฐานสามเหลี่ยม', idealAngle: 'ไม่มีค่าอุดมคติในแหล่ง' },
  't-shaped': { th: 'รูปตัวที', en: 'T-shaped', electronGeometryTh: 'พีระมิดคู่ฐานสามเหลี่ยม', idealAngle: 'ไม่มีค่าอุดมคติในแหล่ง' },
  octahedral: { th: 'ทรงแปดหน้า', en: 'octahedral', electronGeometryTh: 'ทรงแปดหน้า', idealAngle: '90°' },
  'square-pyramidal': { th: 'พีระมิดฐานสี่เหลี่ยม', en: 'square pyramidal', electronGeometryTh: 'ทรงแปดหน้า', idealAngle: 'น้อยกว่า 90°' },
  'square-planar': { th: 'สี่เหลี่ยมแบนราบ', en: 'square planar', electronGeometryTh: 'ทรงแปดหน้า', idealAngle: '90°' },
};

/** [groups][lone pairs] → shape (T7 table). */
const SHAPE_BY_DOMAINS: Record<number, ShapeKey[]> = {
  2: ['linear'],
  3: ['trigonal-planar', 'bent'],
  4: ['tetrahedral', 'trigonal-pyramidal', 'bent'],
  5: ['trigonal-bipyramidal', 'seesaw', 't-shaped', 'linear'],
  6: ['octahedral', 'square-pyramidal', 'square-planar'],
};

export function vseprShape(stericNumber: number, lonePairs: number): ShapeKey | null {
  return SHAPE_BY_DOMAINS[stericNumber]?.[lonePairs] ?? null;
}

/** Electron groups around atom 0: bonded atoms (any bond order counts once) plus lone pairs. */
export function stericNumber(m: Pick<Molecule, 'atoms' | 'bonds'>): number {
  return m.bonds.filter((b) => b.a === 0 || b.b === 0).length + m.atoms[0]!.lonePairs;
}

/** Arrangement of the electron groups around atom 0, from the number of groups (same T7 table rows). */
const ELECTRON_GEOMETRY_BY_GROUPS: Record<number, string> = {
  2: 'เส้นตรง',
  3: 'สามเหลี่ยมแบนราบ',
  4: 'ทรงสี่หน้า',
  5: 'พีระมิดคู่ฐานสามเหลี่ยม',
  6: 'ทรงแปดหน้า',
};

/** Electron-group arrangement (Thai) around the central atom; null for a molecule of two atoms. */
export function electronGeometryTh(m: Pick<Molecule, 'atoms' | 'bonds'>): string | null {
  if (m.atoms.length === 2) return null;
  return ELECTRON_GEOMETRY_BY_GROUPS[stericNumber(m)] ?? null;
}

/** Shape around atom 0; any molecule of two atoms is linear (Ball 9.7). */
export function moleculeShape(m: Pick<Molecule, 'atoms' | 'bonds'>): ShapeKey | null {
  if (m.atoms.length === 2) return 'linear';
  return vseprShape(stericNumber(m), m.atoms[0]!.lonePairs);
}
