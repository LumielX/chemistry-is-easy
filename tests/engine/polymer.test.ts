/**
 * Polymerisation (chapter 13). Monomer formulas and CIDs are PubChem's (PUG REST,
 * accessed 2026-12-06, docs/research/ch13.md T2). Condensation is counted per
 * repeat unit with end groups ignored (D-028): nylon-6,6 and PET lose 2 H2O per
 * repeat unit; a monomer with both groups (lactic acid, amino acids) loses 1.
 */
import { describe, expect, it } from 'vitest';
import { CHECKS } from '@/lib/chemistry-engine/checks';
import { molarMass } from '@/lib/chemistry-engine/formula/mass';
import { parseFormula } from '@/lib/chemistry-engine/formula/parse';
import { MONOMERS, MONOMER_SOURCES } from '@/lib/chemistry-engine/data/monomers';
import { polymerize } from '@/lib/chemistry-engine/polymer';

const M = (f: string) => {
  const r = parseFormula(f);
  if (!r.ok) throw new Error(f);
  return molarMass(r.value.counts);
};
const ok = (ids: string[], n: number) => {
  const r = polymerize(ids, n);
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('monomer table matches PubChem', () => {
  it.each([
    ['ethene', 6325, 'C2H4'],
    ['propene', 8252, 'C3H6'],
    ['chloroethene', 6338, 'C2H3Cl'],
    ['styrene', 7501, 'C8H8'],
    ['tetrafluoroethene', 8301, 'C2F4'],
    ['isoprene', 6557, 'C5H8'],
    ['hexanedioic-acid', 196, 'C6H10O4'],
    ['hexanedioyl-dichloride', 61034, 'C6H8Cl2O2'],
    ['hexane-1,6-diamine', 16402, 'C6H16N2'],
    ['terephthalic-acid', 7489, 'C8H6O4'],
    ['benzene-1,4-diamine', 7814, 'C6H8N2'],
    ['ethane-1,2-diol', 174, 'C2H6O2'],
    ['lactic-acid', 612, 'C3H6O3'],
    ['glycine', 750, 'C2H5NO2'],
    ['alanine', 5950, 'C3H7NO2'],
  ])('%s (CID %i) is %s', (id, cid, formula) => {
    const m = MONOMERS.find((x) => x.id === id);
    expect(m?.cid).toBe(cid);
    expect(m?.formula).toBe(formula);
  });

  it('every display formula has the same atoms as the molecular formula, and sources are dated', () => {
    for (const m of MONOMERS) {
      const a = parseFormula(m.formula);
      const d = parseFormula(m.display.replace(/[-=≡]/g, ''));
      expect(a.ok && d.ok, m.id).toBe(true);
      if (a.ok && d.ok) expect(d.value.counts, m.id).toEqual(a.value.counts);
    }
    for (const s of MONOMER_SOURCES) expect(s.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('polymerize', () => {
  it('addition: polyethene with n = 1000 has 1000 × the molar mass of C2H4 and loses nothing', () => {
    const p = ok(['ethene'], 1000);
    expect(p.type).toBe('addition');
    expect(p.repeatUnitFormula).toBe('C2H4');
    expect(p.molarMass).toBeCloseTo(1000 * M('C2H4'), 6);
    expect(p.byproductCount).toBe(0);
    expect(p.byproduct).toBeNull();
  });

  it('every alkene monomer gives an addition polymer whose repeat unit is the monomer', () => {
    for (const id of ['propene', 'chloroethene', 'styrene', 'tetrafluoroethene', 'isoprene']) {
      const p = ok([id], 10);
      expect(p.type).toBe('addition');
      expect(p.repeatUnitFormula).toBe(MONOMERS.find((m) => m.id === id)!.formula);
    }
  });

  it('nylon-6,6: hexanedioic acid + hexane-1,6-diamine → C12H22N2O2, 2 H2O per repeat unit', () => {
    const p = ok(['hexanedioic-acid', 'hexane-1,6-diamine'], 100);
    expect(p).toMatchObject({ type: 'condensation', repeatUnitFormula: 'C12H22N2O2', byproduct: 'H2O', byproductCount: 200, link: 'amide' });
    expect(p.molarMass).toBeCloseTo(100 * M('C12H22N2O2'), 6);
    expect(p.nameEn).toBe('nylon-6,6');
  });

  it('the acyl chloride route loses HCl instead of water and gives the same repeat unit', () => {
    const p = ok(['hexane-1,6-diamine', 'hexanedioyl-dichloride'], 50);
    expect(p).toMatchObject({ repeatUnitFormula: 'C12H22N2O2', byproduct: 'HCl', byproductCount: 100 });
  });

  it('PET from terephthalic acid + ethane-1,2-diol is C10H8O4; Kevlar is C14H10N2O2', () => {
    expect(ok(['terephthalic-acid', 'ethane-1,2-diol'], 10)).toMatchObject({ repeatUnitFormula: 'C10H8O4', link: 'ester', byproductCount: 20, nameEn: 'PET' });
    expect(ok(['terephthalic-acid', 'benzene-1,4-diamine'], 10)).toMatchObject({ repeatUnitFormula: 'C14H10N2O2', link: 'amide', nameEn: 'Kevlar' });
  });

  it('one monomer with both groups loses 1 H2O per unit: PLA C3H4O2, polyglycine C2H3NO', () => {
    expect(ok(['lactic-acid'], 30)).toMatchObject({ type: 'condensation', repeatUnitFormula: 'C3H4O2', byproductCount: 30, link: 'ester' });
    expect(ok(['glycine'], 30)).toMatchObject({ repeatUnitFormula: 'C2H3NO', byproductCount: 30, link: 'amide' });
  });

  it('refuses pairs that cannot link, mixed types, and bad n', () => {
    for (const ids of [['hexanedioic-acid', 'terephthalic-acid'], ['ethene', 'hexane-1,6-diamine'], ['hexanedioic-acid'], ['ethene', 'propene'], ['glycine', 'hexanedioic-acid'], ['unknown']]) {
      const r = polymerize(ids, 10);
      expect(r.ok, ids.join('+')).toBe(false);
    }
    expect(polymerize(['ethene'], 1).ok).toBe(false);
    expect(polymerize(['ethene'], 2.5).ok).toBe(false);
  });

  it('explains the type from the functional groups in Thai', () => {
    expect(ok(['ethene'], 10).reasonTh).toMatch(/พันธะคู่/);
    expect(ok(['hexanedioic-acid', 'hexane-1,6-diamine'], 10).reasonTh).toMatch(/หมู่ฟังก์ชัน/);
  });
});

describe('CHECKS for chapter 13', () => {
  it('polymerMolarMass and repeatUnitCount agree with polymerize', () => {
    expect(CHECKS.polymerMolarMass!({ monomers: 'ethene', n: 1000 })).toBeCloseTo(1000 * M('C2H4'), 6);
    expect(CHECKS.polymerMolarMass!({ monomers: 'hexanedioic-acid+hexane-1,6-diamine', n: 100 })).toBeCloseTo(100 * M('C12H22N2O2'), 6);
    expect(CHECKS.repeatUnitCount!({ monomers: 'ethene', mass: 28053 })).toBeCloseTo(28053 / M('C2H4'), 6);
    expect(() => CHECKS.polymerMolarMass!({ monomers: 'ethene+propene', n: 10 })).toThrow();
    expect(CHECKS.byproductCount!({ monomers: 'hexanedioic-acid+hexane-1,6-diamine', n: 100 })).toBe(200);
    expect(CHECKS.byproductCount!({ monomers: 'ethene', n: 100 })).toBe(0);
  });
});
