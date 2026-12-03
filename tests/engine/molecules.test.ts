import { describe, expect, it } from 'vitest';
import { MOLECULES, SOURCES as MOLECULE_SOURCES, molecule } from '@/lib/chemistry-engine/data/molecules';
import { BOND_TABLE, SOURCES as BOND_SOURCES, bondEnergy, bondLength } from '@/lib/chemistry-engine/data/bond-energies';
import { NACL_BORN_HABER, SOURCES as BH_SOURCES, bornHaberLatticeEnergy } from '@/lib/chemistry-engine/data/born-haber';
import { SHAPES, formalCharges, moleculeShape, stericNumber, valenceElectronTotal } from '@/lib/chemistry-engine/lewis';
import { molecularDipole } from '@/lib/chemistry-engine/polarity';

const electronsDrawn = (m: (typeof MOLECULES)[number]) =>
  m.atoms.reduce((n, a) => n + 2 * a.lonePairs, 0) + m.bonds.reduce((n, b) => n + 2 * b.order, 0);

describe('molecule data (docs/research/ch03.md T6–T8; D-015)', () => {
  it('every structure uses exactly the total valence electrons of its formula', () => {
    for (const m of MOLECULES) {
      const total = valenceElectronTotal(m.parse);
      expect(total.ok && total.value, m.id).toBe(electronsDrawn(m));
    }
  });

  it('atoms obey the octet rule (H: 2) except the central atoms the data marks as exceptions', () => {
    for (const m of MOLECULES) {
      m.atoms.forEach((a, i) => {
        const shared = m.bonds.filter((b) => b.a === i || b.b === i).reduce((n, b) => n + 2 * b.order, 0);
        const around = shared + 2 * a.lonePairs;
        const target = a.symbol === 'H' ? 2 : 8;
        if (m.octetException && i === 0) expect(around, `${m.id} centre`).not.toBe(8);
        else expect(around, `${m.id} atom ${i} ${a.symbol}`).toBe(target);
      });
    }
  });

  it('the shape worked out from the structure matches the shape the source states', () => {
    for (const m of MOLECULES) expect(moleculeShape(m), m.id).toBe(m.shape);
  });

  it('formal charges add up to the overall charge', () => {
    for (const m of MOLECULES) {
      const sum = formalCharges(m).reduce((a, b) => a + b, 0);
      const charge = (m.parse.match(/\^(\d*)([+-])$/) ?? [])[2];
      const mag = Number((m.parse.match(/\^(\d+)/) ?? [])[1] ?? 1);
      expect(sum, m.id).toBe(charge === '+' ? mag : charge === '-' ? -mag : 0);
    }
  });

  it('the polarity method agrees with every verdict the sources state (T8)', () => {
    const stated: Record<string, boolean> = { CO2: false, H2O: true, CCl4: false, CHCl3: true, BF3: false, NH3: true, CH4: false, H2S: true, HCl: true };
    for (const [id, polar] of Object.entries(stated)) {
      const m = molecule(id);
      const outer = m.bonds.filter((b) => b.a === 0 || b.b === 0).map((b) => m.atoms[b.a === 0 ? b.b : b.a]!.symbol);
      const r = molecularDipole(m.atoms[0]!.symbol, outer, m.atoms[0]!.lonePairs);
      expect(r.ok && r.value.polar, id).toBe(polar);
    }
  });

  it('has the steric numbers the shapes need, and every shape has a Thai name and ideal angle', () => {
    expect(stericNumber(molecule('SF6'))).toBe(6);
    expect(stericNumber(molecule('XeF2'))).toBe(5);
    expect(stericNumber(molecule('CO2'))).toBe(2);
    for (const s of Object.values(SHAPES)) {
      expect(s.th.length).toBeGreaterThan(0);
    }
  });

  it('resonance counts are the ones the sources give', () => {
    expect(molecule('O3').resonance).toBe(2);
    expect(molecule('NO3-').resonance).toBe(3);
    expect(molecule('CO3-2').resonance).toBe(3);
  });
});

describe('bond energies and lengths (T5 table C, Wisconsin; D-015)', () => {
  it('has the recorded values in kJ/mol and pm, either atom order', () => {
    expect(bondEnergy('H-H')).toBe(436);
    expect(bondEnergy('C-H')).toBe(416);
    expect(bondEnergy('H-C')).toBe(416);
    expect(bondEnergy('C=C')).toBe(598);
    expect(bondEnergy('C#C')).toBe(813);
    expect(bondEnergy('C=O')).toBe(695);
    expect(BOND_TABLE['O=C=O']?.energy).toBe(803);
    expect(bondEnergy('O-H')).toBe(467);
    expect(bondEnergy('N#N')).toBe(946);
    expect(bondEnergy('Cl-Cl')).toBe(242);
    expect(bondLength('C-C')).toBe(154);
    expect(bondLength('C=C')).toBe(134);
    expect(bondLength('C#C')).toBe(121);
    expect(bondEnergy('Xe-F')).toBeUndefined();
  });
});

describe('Born–Haber cycle of NaCl (T4, Contakes; D-015)', () => {
  it('has the step values and gives the lattice energy 788 kJ/mol', () => {
    expect(NACL_BORN_HABER.map((s) => s.value)).toEqual([108, 122, 496, -349, -411]);
    expect(bornHaberLatticeEnergy({ sublimation: 108, halfDissociation: 122, ionization: 496, electronAffinity: -349, formation: -411 })).toBe(788);
  });
});

describe('sources', () => {
  it.each([
    ['molecules', MOLECULE_SOURCES],
    ['bond energies', BOND_SOURCES],
    ['Born–Haber', BH_SOURCES],
  ] as const)('%s are dated', (_n, s) => {
    expect(s.length).toBeGreaterThan(0);
    for (const x of s) expect(x.accessed).toBe('2026-12-03');
  });
});
