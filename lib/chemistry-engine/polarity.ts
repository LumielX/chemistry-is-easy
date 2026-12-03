/**
 * Molecular polarity (chapter 3): each bond is a dipole of size ΔEN pointing
 * along the ideal VSEPR direction; the molecule is polar when they do not cancel.
 * A teaching model on ideal geometry: real bond angles and lone-pair effects on
 * dipole size are not modelled, and the result is a yes/no, not a dipole moment.
 */
import { ELEMENT_BY_SYMBOL } from './data/elements';
import { fail, okResult, type Result } from './result';

export type Vec3 = [number, number, number];
const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const rad = (deg: number) => (deg * Math.PI) / 180;
const inPlane = (deg: number): Vec3 => [Math.cos(rad(deg)), Math.sin(rad(deg)), 0];

/**
 * Electron-domain positions, listed in the order lone pairs take them:
 * trigonal bipyramid → equatorial first; octahedron → the second lone pair opposite the first.
 */
const POSITIONS: Record<number, Vec3[]> = {
  2: [[1, 0, 0], [-1, 0, 0]],
  3: [inPlane(90), inPlane(210), inPlane(330)],
  4: [norm([1, 1, 1]), norm([1, -1, -1]), norm([-1, 1, -1]), norm([-1, -1, 1])],
  5: [inPlane(0), inPlane(120), inPlane(240), [0, 0, 1], [0, 0, -1]],
  6: [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]],
};

export function domainDirections(stericNumber: number, lonePairs: number): { v: Vec3; lone: boolean }[] {
  const pos = POSITIONS[stericNumber];
  if (!pos) throw new Error(`steric number ${stericNumber} is outside 2–6`);
  if (!Number.isInteger(lonePairs) || lonePairs < 0 || lonePairs > stericNumber - 2) {
    throw new Error(`${lonePairs} lone pairs with steric number ${stericNumber} is not supported`);
  }
  return pos.map((v, i) => ({ v, lone: i < lonePairs }));
}

export function molecularDipole(central: string, outer: readonly string[], lonePairs: number): Result<{ polar: boolean; magnitude: number }> {
  const en = (s: string) => ELEMENT_BY_SYMBOL.get(s)?.electronegativity ?? null;
  const ec = en(central);
  if (ec === null) return fail(`ไม่มีค่าอิเล็กโทรเนกาติวิตีของ ${central} ในข้อมูล จึงบอกสภาพขั้วไม่ได้`);
  const diffs: number[] = [];
  for (const o of outer) {
    const eo = en(o);
    if (eo === null) return fail(`ไม่มีค่าอิเล็กโทรเนกาติวิตีของ ${o} ในข้อมูล จึงบอกสภาพขั้วไม่ได้`);
    diffs.push(eo - ec);
  }
  if (outer.length === 1 && lonePairs === 0) {
    const m = Math.abs(diffs[0]!);
    return okResult({ polar: m > 1e-6, magnitude: m });
  }
  let dirs: { v: Vec3; lone: boolean }[];
  try {
    dirs = domainDirections(outer.length + lonePairs, lonePairs);
  } catch {
    return fail('เครื่องมือนี้รองรับรูปร่างที่มีกลุ่มอิเล็กตรอนรอบอะตอมกลาง 2–6 กลุ่มเท่านั้น');
  }
  const bonds = dirs.filter((d) => !d.lone);
  const sum: Vec3 = [0, 0, 0];
  bonds.forEach((b, i) => {
    for (let k = 0; k < 3; k++) sum[k]! += diffs[i]! * b.v[k]!;
  });
  const magnitude = Math.hypot(...sum);
  return okResult({ polar: magnitude > 1e-6, magnitude });
}
