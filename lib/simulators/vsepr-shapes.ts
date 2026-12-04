/**
 * Pure helpers for the vsepr-shapes simulator: turns ideal 3D electron-domain
 * directions (lib/chemistry-engine/polarity.ts) into a 2D drawing with the
 * textbook convention — plain line in the page, wedge towards the viewer,
 * dashes away from the viewer.
 */
import type { Molecule } from '@/lib/chemistry-engine/data/molecules';
import { parseFormula } from '@/lib/chemistry-engine/formula/parse';
import { SHAPES, moleculeShape, stericNumber } from '@/lib/chemistry-engine/lewis';
import { molecularDipole, type Vec3 } from '@/lib/chemistry-engine/polarity';

/** Atoms bonded to the central atom (atom 0), in bond order. */
export const outerAtoms = (m: Molecule) => m.bonds.filter((b) => b.a === 0 || b.b === 0).map((b) => m.atoms[b.a === 0 ? b.b : b.a]!.symbol);

/** True when another atom besides atom 0 is also a centre (C₂H₂, C₂H₄): no single-centre polarity verdict. */
export const hasTwoCentres = (m: Molecule) => m.atoms.length > 2 && m.bonds.some((b) => b.a !== 0 && b.b !== 0);

/**
 * Why the tool gives no polarity verdict, or null when it does give one.
 * The verdict comes from electronegativity differences on the ideal shape, so it
 * cannot judge ions (charged species are not "polar molecules"), molecules whose
 * bonds are all between one element (O₃: no ΔEN, yet the sources do not call it
 * non-polar), or molecules with two central atoms.
 */
export function polarityNotJudged(m: Molecule): { shortTh: string; textTh: string } | null {
  const f = parseFormula(m.parse);
  if (f.ok && f.value.charge !== 0) return { shortTh: 'เป็นไอออน', textTh: `${m.display} เป็นไอออน จึงไม่บอกสภาพขั้วแบบโมเลกุล` };
  if (hasTwoCentres(m)) return { shortTh: 'มีอะตอมกลางสองอะตอม', textTh: `${m.display} มีอะตอมกลางสองอะตอม เครื่องนี้จึงไม่ประเมินสภาพขั้ว` };
  if (m.atoms.length > 2 && m.atoms.every((a) => a.symbol === m.atoms[0]!.symbol))
    return {
      shortTh: 'พันธะเป็นธาตุเดียวกัน',
      textTh: `พันธะทุกพันธะใน ${m.display} เป็นธาตุเดียวกัน เครื่องนี้ประเมินสภาพขั้วจากผลต่างอิเล็กโทรเนกาติวิตีจึงไม่ประเมินโมเลกุลนี้`,
    };
  return null;
}

/** Polarity from the bond dipoles on the ideal shape; null when the tool does not judge it. */
export function polarityOf(m: Molecule): boolean | null {
  if (polarityNotJudged(m)) return null;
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
  const skip = polarityNotJudged(m);
  const p = polarityOf(m);
  const polar = skip && !hasTwoCentres(m) ? ` · ${skip.textTh}` : p === null ? '' : p ? ' โมเลกุลมีขั้ว เพราะขั้วของพันธะไม่หักล้างกัน' : ' โมเลกุลไม่มีขั้ว เพราะขั้วของพันธะหักล้างกันหมด';
  return head + polar;
}

export interface ProjectedDomain {
  x: number;
  /** Up is positive. */
  y: number;
  style: 'plane' | 'wedge' | 'dash';
  lone: boolean;
}

type Slot = [x: number, y: number, style: ProjectedDomain['style']];

/**
 * Textbook 2D layouts per (electron groups, lone pairs): where each bond and each
 * lone pair is drawn, and whether a bond is in the page, a wedge or dashes.
 * Projecting the 3D geometry from one fixed view always made some shape overlap
 * (an SF₄ fluorine behind S, the four XeF₄ fluorines on one line), so each
 * shape gets the view chemistry books use. The 3D directions stay the basis
 * for polarity (lib/chemistry-engine/polarity.ts).
 */
const LAYOUT: Record<string, { lone: Slot[]; bonds: Slot[] }> = {
  '2/0': { lone: [], bonds: [[-1, 0, 'plane'], [1, 0, 'plane']] },
  '3/0': { lone: [], bonds: [[0, 1, 'plane'], [-0.87, -0.5, 'plane'], [0.87, -0.5, 'plane']] },
  '3/1': { lone: [[0, 1, 'plane']], bonds: [[-0.87, -0.5, 'plane'], [0.87, -0.5, 'plane']] },
  '4/0': { lone: [], bonds: [[0, 1, 'plane'], [-0.94, -0.34, 'plane'], [0.5, -0.62, 'wedge'], [0.9, -0.15, 'dash']] },
  '4/1': { lone: [[0, 0.9, 'plane']], bonds: [[-0.94, -0.34, 'plane'], [0.94, -0.34, 'plane'], [0.2, -0.8, 'wedge']] },
  '4/2': { lone: [[-0.5, 0.75, 'wedge'], [0.5, 0.75, 'dash']], bonds: [[-0.82, -0.55, 'plane'], [0.82, -0.55, 'plane']] },
  '5/0': { lone: [], bonds: [[0, 1, 'plane'], [0, -1, 'plane'], [-1, 0, 'plane'], [0.62, -0.42, 'wedge'], [0.62, 0.42, 'dash']] },
  '5/1': { lone: [[-0.9, 0, 'plane']], bonds: [[0, 1, 'plane'], [0, -1, 'plane'], [0.62, -0.42, 'wedge'], [0.62, 0.42, 'dash']] },
  '5/2': { lone: [[0.62, -0.42, 'wedge'], [0.62, 0.42, 'dash']], bonds: [[0, 1, 'plane'], [0, -1, 'plane'], [-1, 0, 'plane']] },
  '5/3': { lone: [[-0.9, 0, 'plane'], [0.62, -0.42, 'wedge'], [0.62, 0.42, 'dash']], bonds: [[0, 1, 'plane'], [0, -1, 'plane']] },
  '6/0': { lone: [], bonds: [[0, 1, 'plane'], [0, -1, 'plane'], [-1, 0, 'plane'], [1, 0, 'plane'], [-0.5, -0.5, 'wedge'], [0.5, 0.5, 'dash']] },
  '6/1': { lone: [[0, -0.9, 'plane']], bonds: [[0, 1, 'plane'], [-1, 0, 'plane'], [1, 0, 'plane'], [-0.5, -0.5, 'wedge'], [0.5, 0.5, 'dash']] },
  '6/2': { lone: [[0, 0.9, 'plane'], [0, -0.9, 'plane']], bonds: [[-1, 0, 'plane'], [1, 0, 'plane'], [-0.5, -0.5, 'wedge'], [0.5, 0.5, 'dash']] },
};

/** Places each domain (lone pairs and bonds keep their order from domainDirections) on its textbook slot. */
export function projectDomains(domains: readonly { v: Vec3; lone: boolean }[]): ProjectedDomain[] {
  const lp = domains.filter((d) => d.lone).length;
  const layout = LAYOUT[`${domains.length}/${lp}`];
  if (!layout) throw new Error(`no drawing for ${domains.length} groups with ${lp} lone pairs`);
  let li = 0;
  let bi = 0;
  return domains.map((d) => {
    const [x, y, style] = d.lone ? layout.lone[li++]! : layout.bonds[bi++]!;
    return { x, y, style, lone: d.lone };
  });
}
