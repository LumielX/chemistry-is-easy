/**
 * Pure helpers for the vsepr-shapes simulator: turns ideal 3D electron-domain
 * directions (lib/chemistry-engine/polarity.ts) into a 2D drawing with the
 * textbook convention — plain line in the page, wedge towards the viewer,
 * dashes away from the viewer. Each steric number has a fixed, slightly
 * turned view so no two domains land on the same point.
 */
import type { Molecule } from '@/lib/chemistry-engine/data/molecules';
import { SHAPES, moleculeShape, stericNumber } from '@/lib/chemistry-engine/lewis';
import { molecularDipole, type Vec3 } from '@/lib/chemistry-engine/polarity';

/** Atoms bonded to the central atom (atom 0), in bond order. */
export const outerAtoms = (m: Molecule) => m.bonds.filter((b) => b.a === 0 || b.b === 0).map((b) => m.atoms[b.a === 0 ? b.b : b.a]!.symbol);

/** True when another atom besides atom 0 is also a centre (C₂H₂, C₂H₄): no single-centre polarity verdict. */
export const hasTwoCentres = (m: Molecule) => m.atoms.length > 2 && m.bonds.some((b) => b.a !== 0 && b.b !== 0);

/** Polarity from the bond dipoles on the ideal shape; null when the tool does not judge it. */
export function polarityOf(m: Molecule): boolean | null {
  if (hasTwoCentres(m)) return null;
  const r = molecularDipole(m.atoms[0]!.symbol, outerAtoms(m), m.atoms.length === 2 ? 0 : m.atoms[0]!.lonePairs);
  return r.ok ? r.value.polar : null;
}

export function vseprSummary(m: Molecule): string {
  const shape = moleculeShape(m)!;
  const s = SHAPES[shape];
  const angle = m.angle ? `มุมพันธะ ${m.angle} ตาม ${m.source}` : `มุมอุดมคติ ${s.idealAngle}`;
  const head =
    m.atoms.length === 2
      ? `${m.display} เป็นโมเลกุลสองอะตอม จึงมีรูปร่างเส้นตรง`
      : `${m.display}: อะตอมกลางมีกลุ่มอิเล็กตรอน ${stericNumber(m)} กลุ่ม (พันธะ ${outerAtoms(m).length} คู่โดดเดี่ยว ${m.atoms[0]!.lonePairs}) รูปร่าง${s.th} ${angle}`;
  const p = polarityOf(m);
  const polar = p === null ? '' : p ? ' โมเลกุลมีขั้ว เพราะขั้วของพันธะไม่หักล้างกัน' : ' โมเลกุลไม่มีขั้ว เพราะขั้วของพันธะหักล้างกันหมด';
  return head + polar;
}

export interface ProjectedDomain {
  x: number;
  /** Up is positive. */
  y: number;
  style: 'plane' | 'wedge' | 'dash';
  lone: boolean;
}

const PLANE_LIMIT = 0.45;
const rad = (d: number) => (d * Math.PI) / 180;
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** Screen basis (right, up, toward viewer) for each steric number. */
function basis(domains: readonly { v: Vec3 }[]): [Vec3, Vec3, Vec3] {
  const n = domains.length;
  if (n <= 3) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; // already in the xy plane
  if (n === 4) {
    // The plane through the first two domains becomes the page; the other two point out of it.
    const [a, b] = [domains[0]!.v, domains[1]!.v];
    return [norm(sub(a, b)), norm(add(a, b)), norm(cross(a, b))];
  }
  // 5 and 6: the z axis (axial bonds) points up the page.
  return [[1, 0, 0], [0, 0, 1], [0, -1, 0]];
}

/** Turn about the vertical axis so domains that would overlap separate (and wedges read as wedges). */
const TILT: Record<number, number> = { 4: 20, 5: 15, 6: 25 };

export function projectDomains(domains: readonly { v: Vec3; lone: boolean }[]): ProjectedDomain[] {
  const [ex, ey, ez] = basis(domains);
  const t = rad(TILT[domains.length] ?? 0);
  return domains.map((d) => {
    const x0 = dot(d.v, ex);
    const z0 = dot(d.v, ez);
    const x = x0 * Math.cos(t) - z0 * Math.sin(t);
    const z = x0 * Math.sin(t) + z0 * Math.cos(t);
    const style = Math.abs(z) < PLANE_LIMIT ? 'plane' : z > 0 ? 'wedge' : 'dash';
    return { x, y: dot(d.v, ey), style, lone: d.lone };
  });
}
