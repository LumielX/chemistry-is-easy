/**
 * Pure helpers for the lewis-builder simulator (PLAN §7.1 #6, §8.2): start from
 * the single-bond skeleton, let the learner add lone pairs and raise bond
 * orders, and check the result. Only listed species (no typed formulas).
 */
import type { Molecule } from '@/lib/chemistry-engine/data/molecules';
import { formalCharges, valenceElectronTotal } from '@/lib/chemistry-engine/lewis';

export type Structure = Pick<Molecule, 'atoms' | 'bonds'>;

export function startStructure(m: Structure): Structure {
  return { atoms: m.atoms.map((a) => ({ ...a, lonePairs: 0 })), bonds: m.bonds.map((b) => ({ ...b, order: 1 as const })) };
}

/** Electrons around atom i: its lone pairs plus every bond it shares. */
export function electronsAround(s: Structure, i: number): number {
  return 2 * s.atoms[i]!.lonePairs + s.bonds.filter((b) => b.a === i || b.b === i).reduce((n, b) => n + 2 * b.order, 0);
}

export const electronsUsed = (s: Structure) => s.atoms.reduce((n, a) => n + 2 * a.lonePairs, 0) + s.bonds.reduce((n, b) => n + 2 * b.order, 0);

export interface LewisCheck {
  ok: boolean;
  messages: string[];
  /** Set when the structure is valid but its formal charges are further from zero than the reference (supplementary). */
  note?: string;
}

/**
 * Correct when the electron total matches and every atom has the same number of
 * electrons around it as in the reference (8, H 2, or the central atom's count
 * for an octet exception). Any resonance form therefore passes.
 */
export function checkLewis(target: Molecule, attempt: Structure): LewisCheck {
  const total = valenceElectronTotal(target.parse);
  const need = total.ok ? total.value : electronsUsed(target);
  const used = electronsUsed(attempt);
  const messages: string[] = [];
  if (used !== need) messages.push(`ใช้อิเล็กตรอนไป ${used} ตัว แต่ ${target.display} มีเวเลนซ์อิเล็กตรอนทั้งหมด ${need} ตัว`);
  attempt.atoms.forEach((a, i) => {
    const want = electronsAround(target, i);
    const got = electronsAround(attempt, i);
    if (got !== want) messages.push(`${a.symbol} (อะตอมที่ ${i + 1}) มีอิเล็กตรอนรอบตัว ${got} ตัว ต้องมี ${want} ตัว`);
  });
  if (messages.length) return { ok: false, messages };
  const spread = (s: Structure) => formalCharges(s).reduce((n, f) => n + Math.abs(f), 0);
  return {
    ok: true,
    messages: [],
    ...(spread(attempt) > spread(target)
      ? { note: 'โครงสร้างนี้ถูกตามจำนวนอิเล็กตรอน แต่ประจุฟอร์มัลห่างจากศูนย์มากกว่าโครงสร้างที่นิยมใช้ (เสริม: นอกหลักสูตร)' }
      : {}),
  };
}

const VIEW = { cx: 180, cy: 130, r: 88 };
const at = (deg: number, r = VIEW.r, cx = VIEW.cx, cy = VIEW.cy) => ({ x: cx + r * Math.cos((deg * Math.PI) / 180), y: cy + r * Math.sin((deg * Math.PI) / 180) });

/** Angles (degrees, screen y down) for n neighbours around one centre. */
const STAR: Record<number, number[]> = { 1: [0], 2: [180, 0], 3: [-90, 30, 150], 4: [180, -90, 0, 90], 5: [-90, -18, 54, 126, 198], 6: [0, 60, 120, 180, 240, 300] };

/** 2D positions (viewBox 360 × 260) for drawing a Lewis structure. */
export function layoutLewis(s: Structure): { x: number; y: number }[] {
  const n = s.atoms.length;
  const neighbours = (i: number) => s.bonds.filter((b) => b.a === i || b.b === i).map((b) => (b.a === i ? b.b : b.a));
  if (n === 2) return [{ x: VIEW.cx - 50, y: VIEW.cy }, { x: VIEW.cx + 50, y: VIEW.cy }];
  const twoCentres = neighbours(1).some((j) => j !== 0);
  const pos: { x: number; y: number }[] = Array.from({ length: n }, () => ({ x: VIEW.cx, y: VIEW.cy }));
  if (!twoCentres) {
    neighbours(0).forEach((j, k, all) => {
      pos[j] = at(STAR[all.length]![k]!);
    });
    return pos;
  }
  // Two centres side by side (C₂H₂, C₂H₄): each centre's other atoms fan out on its outer side.
  const left = { x: VIEW.cx - 50, y: VIEW.cy };
  const right = { x: VIEW.cx + 50, y: VIEW.cy };
  pos[0] = left;
  pos[1] = right;
  const fan = (centre: number, base: { x: number; y: number }, outward: 180 | 0) => {
    const others = neighbours(centre).filter((j) => j > 1);
    const angles = others.length === 1 ? [outward] : [outward - 60, outward + 60];
    others.forEach((j, k) => {
      pos[j] = at(angles[k]!, 70, base.x, base.y);
    });
  };
  fan(0, left, 180);
  fan(1, right, 0);
  return pos;
}
