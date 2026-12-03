import { describe, expect, it } from 'vitest';
import { enthalpyFromBonds } from '@/lib/chemistry-engine/bond-energy';
import { formalCharge, valenceElectrons, valenceElectronTotal } from '@/lib/chemistry-engine/lewis';

describe('valence electrons of main-group atoms (group 1–2: group number; 13–18: group − 10; H 1, He 2)', () => {
  it('reads them from the group', () => {
    expect(valenceElectrons('H')).toBe(1);
    expect(valenceElectrons('He')).toBe(2);
    expect(valenceElectrons('Na')).toBe(1);
    expect(valenceElectrons('Mg')).toBe(2);
    expect(valenceElectrons('B')).toBe(3);
    expect(valenceElectrons('C')).toBe(4);
    expect(valenceElectrons('Cl')).toBe(7);
    expect(valenceElectrons('Xe')).toBe(8);
  });

  it('refuses transition metals and unknown symbols instead of guessing', () => {
    expect(valenceElectrons('Fe')).toBeNull();
    expect(valenceElectrons('Xx')).toBeNull();
  });
});

describe('valenceElectronTotal (sum over atoms, minus the charge)', () => {
  it('counts molecules and ions', () => {
    expect(valenceElectronTotal('H2O')).toEqual({ ok: true, value: 8 });
    expect(valenceElectronTotal('CO2')).toEqual({ ok: true, value: 16 });
    expect(valenceElectronTotal('NH4^+')).toEqual({ ok: true, value: 8 });
    expect(valenceElectronTotal('CO3^2-')).toEqual({ ok: true, value: 24 });
    expect(valenceElectronTotal('SO4^2-')).toEqual({ ok: true, value: 32 });
  });

  it('explains what it cannot count', () => {
    expect(valenceElectronTotal('FeCl3').ok).toBe(false);
    expect(valenceElectronTotal('H2Q').ok).toBe(false);
  });
});

describe('formalCharge = valence electrons − lone-pair electrons − bonding electrons / 2', () => {
  it('matches hand counts', () => {
    // N in NH4+: 5 valence, 0 lone electrons, 4 bonds (8 shared electrons)
    expect(formalCharge({ valence: 5, loneElectrons: 0, bondingElectrons: 8 })).toBe(1);
    // O with 3 lone pairs and one single bond
    expect(formalCharge({ valence: 6, loneElectrons: 6, bondingElectrons: 2 })).toBe(-1);
    // C in CO2: 4 valence, 0 lone, two double bonds
    expect(formalCharge({ valence: 4, loneElectrons: 0, bondingElectrons: 8 })).toBe(0);
  });
});

describe('enthalpyFromBonds (ΔH ≈ Σ broken − Σ formed, average bond energies)', () => {
  // A small fixture table; the real one (data/bond-energies.ts) comes from the chapter 3 research.
  const table = { 'H-H': 400, 'Cl-Cl': 200, 'H-Cl': 400 };

  it('sums bonds broken minus bonds formed', () => {
    const r = enthalpyFromBonds([{ bond: 'H-H', count: 1 }, { bond: 'Cl-Cl', count: 1 }], [{ bond: 'H-Cl', count: 2 }], table);
    expect(r).toEqual({ ok: true, value: { deltaH: -200, broken: 600, formed: 800 } });
  });

  it('accepts a bond written either way round', () => {
    const r = enthalpyFromBonds([{ bond: 'Cl-H', count: 1 }], [], table);
    expect(r.ok && r.value.broken).toBe(400);
  });

  it('refuses a bond that is not in the table, naming it', () => {
    const r = enthalpyFromBonds([{ bond: 'Xe-F', count: 1 }], [], table);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reasonTh).toContain('Xe-F');
  });

  it('refuses a non-positive or non-integer count', () => {
    expect(enthalpyFromBonds([{ bond: 'H-H', count: 0 }], [], table).ok).toBe(false);
    expect(enthalpyFromBonds([{ bond: 'H-H', count: 1.5 }], [], table).ok).toBe(false);
  });
});

describe('chapter 3 CHECKS', async () => {
  const { CHECKS } = await import('@/lib/chemistry-engine/checks');
  it('bond enthalpy from the chapter table (H2 + Cl2 -> 2HCl: 436 + 242 - 2 x 431)', () => {
    expect(CHECKS.bondEnthalpy!({ broken: 'H-H:1,Cl-Cl:1', formed: 'H-Cl:2' })).toBe(-184);
    expect(() => CHECKS.bondEnthalpy!({ broken: 'Xe-F:1', formed: '' })).toThrow();
  });
  it('Born-Haber lattice energy and valence electron totals', () => {
    expect(CHECKS.bornHaberLatticeEnergy!({ sublimation: 108, halfDissociation: 122, ionization: 496, electronAffinity: -349, formation: -411 })).toBe(788);
    expect(CHECKS.valenceElectrons!({ formula: 'CO3^2-' })).toBe(24);
  });
});
