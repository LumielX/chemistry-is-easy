import { describe, expect, it } from 'vitest';
import { MOLECULES, molecule } from '@/lib/chemistry-engine/data/molecules';
import { REACTIONS, reactionEnergy, reactionSummary } from '@/lib/simulators/bond-energy';
import { checkLewis, electronsAround, layoutLewis, startStructure } from '@/lib/simulators/lewis-builder';
import { vseprSummary } from '@/lib/simulators/vsepr-shapes';

describe('bond-energy reactions', () => {
  it('every preset uses only bonds in the chapter table and balances its bond counts', () => {
    for (const r of REACTIONS) expect(reactionEnergy(r).ok, r.id).toBe(true);
  });

  it('computes the hand-worked values (table: Wisconsin, D-015)', () => {
    const v = (id: string) => {
      const r = reactionEnergy(REACTIONS.find((x) => x.id === id)!);
      if (!r.ok) throw new Error(r.reasonTh);
      return r.value.deltaH;
    };
    expect(v('h2-cl2')).toBe(-184); // 436 + 242 − 2 × 431
    expect(v('h2-o2')).toBe(-498); // 2 × 436 + 498 − 4 × 467
    expect(v('n2-h2')).toBe(-92); // 946 + 3 × 436 − 6 × 391
    expect(v('ch4-o2')).toBe(-814); // 4 × 416 + 2 × 498 − (2 × 803 + 4 × 467)
  });

  it('says the value is an estimate from average bond energies, and whether energy is released', () => {
    const s = reactionSummary(REACTIONS.find((x) => x.id === 'h2-cl2')!);
    expect(s).toMatch(/ประมาณ/);
    expect(s).toMatch(/คายพลังงาน/);
    expect(s).toContain('184');
  });
});

describe('lewis-builder', () => {
  it('starts from single bonds only, with the electrons still to place', () => {
    const s = startStructure(molecule('CO2'));
    expect(s.bonds.every((b) => b.order === 1)).toBe(true);
    expect(s.atoms.every((a) => a.lonePairs === 0)).toBe(true);
  });

  it('accepts the stored structure for every species it offers, and any resonance form', () => {
    for (const m of MOLECULES.filter((x) => x.lewis)) expect(checkLewis(m, m).ok, m.id).toBe(true);
    const o3 = molecule('O3');
    const other = { ...o3, atoms: [o3.atoms[0]!, { symbol: 'O', lonePairs: 3 }, { symbol: 'O', lonePairs: 2 }], bonds: [{ a: 0, b: 1, order: 1 as const }, { a: 0, b: 2, order: 2 as const }] };
    expect(checkLewis(o3, other).ok).toBe(true);
  });

  it('names the atoms that are short of or over their electrons, and the electron total', () => {
    const r = checkLewis(molecule('H2O'), startStructure(molecule('H2O')));
    expect(r.ok).toBe(false);
    expect(r.messages.join(' ')).toMatch(/O/);
    expect(r.messages.join(' ')).toMatch(/8/);
    expect(electronsAround(molecule('H2O'), 0)).toBe(8);
  });

  it('lays out every species with atoms apart from each other', () => {
    for (const m of MOLECULES.filter((x) => x.lewis)) {
      const p = layoutLewis(m);
      const keys = new Set(p.map((q) => `${Math.round(q.x)},${Math.round(q.y)}`));
      expect(keys.size, m.id).toBe(m.atoms.length);
    }
  });
});

describe('vsepr-shapes summary', () => {
  it('states groups, lone pairs, shape, the stated angle with its source, and polarity', () => {
    const s = vseprSummary(molecule('H2O'));
    expect(s).toContain('H₂O');
    expect(s).toContain('4 กลุ่ม');
    expect(s).toContain('มุมงอ');
    expect(s).toContain('104.5°');
    expect(s).toMatch(/มีขั้ว/);
  });

  it('does not give a polarity verdict for molecules with two central atoms', () => {
    expect(vseprSummary(molecule('C2H4'))).not.toMatch(/ไม่มีขั้ว|มีขั้ว/);
  });
});
