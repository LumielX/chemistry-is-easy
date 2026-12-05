import { describe, expect, it } from 'vitest';
import { condensedFormula, skeletalPoints } from '@/lib/chemistry-engine/organic/draw';
import { nameStructure } from '@/lib/chemistry-engine/organic/name';
import { buildMolecule, molecularFormula, validateStructure, type OrganicStructure } from '@/lib/chemistry-engine/organic/structure';

const S = (o: Partial<OrganicStructure>): OrganicStructure => ({ chainLength: 1, group: 'none', substituents: [], ...o });
const name = (s: OrganicStructure) => {
  const r = nameStructure(s);
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('validateStructure (PLAN §8.1 scope and chemical sense)', () => {
  it('a carbon with five bonds is refused', () => {
    const r = validateStructure(S({ chainLength: 3, multipleBond: { position: 1, order: 3 }, substituents: [{ kind: 'methyl', position: 2 }, { kind: 'methyl', position: 2 }] }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reasonTh).toMatch(/พันธะเกิน 4/);
  });

  it('a ketone at the end of the chain, an aldehyde away from C1, and out-of-range sizes are refused', () => {
    expect(validateStructure(S({ chainLength: 4, group: 'ketone', groupPosition: 1 })).ok).toBe(false);
    expect(validateStructure(S({ chainLength: 4, group: 'aldehyde', groupPosition: 2 })).ok).toBe(false);
    expect(validateStructure(S({ chainLength: 11 })).ok).toBe(false);
    expect(validateStructure(S({ chainLength: 4, multipleBond: { position: 4, order: 2 } })).ok).toBe(false);
    const five = validateStructure(S({ chainLength: 6, substituents: Array.from({ length: 5 }, () => ({ kind: 'methyl' as const, position: 3 })) }));
    expect(five.ok).toBe(false);
    if (!five.ok) expect(five.reasonTh).toMatch(/ยังไม่รองรับ/);
  });

  it('an OH on a carbon of the double bond (an enol) is out of scope', () => {
    const r = validateStructure(S({ chainLength: 3, multipleBond: { position: 1, order: 2 }, group: 'alcohol', groupPosition: 2 }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reasonTh).toMatch(/ยังไม่รองรับ/);
  });

  it('hydrogens fill each valence', () => {
    const m = buildMolecule(S({ chainLength: 3, group: 'carboxylic-acid' }));
    expect(m.atoms.map((a) => `${a.el}${a.h}`)).toEqual(['C0', 'C2', 'C3', 'O0', 'O1']);
  });
});

describe('molecular and condensed formulas', () => {
  it.each([
    [S({ chainLength: 4, substituents: [{ kind: 'methyl', position: 2 }] }), 'C5H12', 'CH₃CH(CH₃)CH₂CH₃'],
    [S({ chainLength: 3, multipleBond: { position: 1, order: 2 } }), 'C3H6', 'CH₂=CHCH₃'],
    [S({ chainLength: 3, group: 'alcohol', groupPosition: 2 }), 'C3H8O', 'CH₃CH(OH)CH₃'],
    [S({ chainLength: 2, group: 'alcohol', groupPosition: 1 }), 'C2H6O', 'CH₃CH₂OH'],
    [S({ chainLength: 3, group: 'aldehyde' }), 'C3H6O', 'CH₃CH₂CHO'],
    [S({ chainLength: 4, group: 'ketone', groupPosition: 2 }), 'C4H8O', 'CH₃COCH₂CH₃'],
    [S({ chainLength: 2, group: 'carboxylic-acid' }), 'C2H4O2', 'CH₃COOH'],
    [S({ chainLength: 2, group: 'ester', groupPartnerLength: 2 }), 'C4H8O2', 'CH₃COOCH₂CH₃'],
    [S({ chainLength: 3, group: 'ether', groupPosition: 2, groupPartnerLength: 1 }), 'C4H10O', 'CH₃CH(OCH₃)CH₃'],
    [S({ chainLength: 3, group: 'amine', groupPosition: 1 }), 'C3H9N', 'CH₃CH₂CH₂NH₂'],
    [S({ chainLength: 2, group: 'amide' }), 'C2H5NO', 'CH₃CONH₂'],
    [S({ substituents: [{ kind: 'chloro', position: 1 }, { kind: 'chloro', position: 1 }] }), 'CH2Cl2', 'CH₂Cl₂'],
  ])('%#', (s, formula, condensed) => {
    expect(molecularFormula(s)).toBe(formula);
    expect(condensedFormula(s, name(s).principalChain)).toBe(condensed);
  });
});

describe('principal chain, numbering, and isomer note', () => {
  it('an ethyl on C2 makes a longer chain: 3-methylpentane', () => {
    expect(name(S({ chainLength: 4, substituents: [{ kind: 'ethyl', position: 2 }] })).name).toBe('3-methylpentane');
  });

  it('a longer alkoxy side becomes the parent: CH₃–O–CH₂CH₂CH₃ is 1-methoxypropane either way it is built', () => {
    expect(name(S({ chainLength: 1, group: 'ether', groupPosition: 1, groupPartnerLength: 3 })).name).toBe('1-methoxypropane');
    expect(name(S({ chainLength: 3, group: 'ether', groupPosition: 1, groupPartnerLength: 1 })).name).toBe('1-methoxypropane');
  });

  it('geometric isomers: but-2-ene and pent-2-ene yes; but-1-ene and 2-methylbut-2-ene no', () => {
    expect(name(S({ chainLength: 4, multipleBond: { position: 2, order: 2 } })).mayHaveGeometricIsomers).toBe(true);
    expect(name(S({ chainLength: 5, multipleBond: { position: 2, order: 2 } })).mayHaveGeometricIsomers).toBe(true);
    expect(name(S({ chainLength: 4, multipleBond: { position: 1, order: 2 } })).mayHaveGeometricIsomers).toBe(false);
    expect(name(S({ chainLength: 4, multipleBond: { position: 2, order: 2 }, substituents: [{ kind: 'methyl', position: 2 }] })).mayHaveGeometricIsomers).toBe(false);
  });

  it('the steps explain the chain, the numbering and the prefixes', () => {
    const r = name(S({ chainLength: 5, substituents: [{ kind: 'methyl', position: 4 }, { kind: 'chloro', position: 2 }] }));
    expect(r.name).toBe('2-chloro-4-methylpentane');
    expect(r.steps.join(' ')).toMatch(/ตัวอักษร/);
  });

  it('the skeletal drawing has one point per heavy atom and no two atoms on top of each other', () => {
    for (const s of [S({ chainLength: 5, substituents: [{ kind: 'methyl', position: 2 }, { kind: 'methyl', position: 2 }, { kind: 'chloro', position: 3 }] }), S({ chainLength: 4, group: 'ester', groupPartnerLength: 3 })]) {
      const k = skeletalPoints(s, name(s).principalChain);
      expect(k.atoms).toHaveLength(buildMolecule(s).atoms.length);
      for (let i = 0; i < k.atoms.length; i++)
        for (let j = i + 1; j < k.atoms.length; j++) expect(Math.hypot(k.atoms[i]!.x - k.atoms[j]!.x, k.atoms[i]!.y - k.atoms[j]!.y)).toBeGreaterThan(0.4);
    }
  });

  it('bonds at each atom are spread out: 120° for two or three bonds, 180° through a triple bond', () => {
    const cases = [
      S({ chainLength: 2, group: 'ester', groupPartnerLength: 2 }),
      S({ chainLength: 4, substituents: [{ kind: 'methyl', position: 2 }] }),
      S({ chainLength: 4, multipleBond: { position: 2, order: 3 } }),
      S({ chainLength: 5, group: 'ketone', groupPosition: 3, substituents: [{ kind: 'chloro', position: 2 }] }),
      S({ chainLength: 3, group: 'ether', groupPosition: 2, groupPartnerLength: 2 }),
    ];
    for (const s of cases) {
      const k = skeletalPoints(s, name(s).principalChain);
      k.atoms.forEach((a, i) => {
        const bonds = k.bonds.filter((b) => b.a === i || b.b === i);
        const dirs = bonds.map((b) => {
          const o = k.atoms[b.a === i ? b.b : b.a]!;
          return (Math.atan2(o.y - a.y, o.x - a.x) * 180) / Math.PI;
        });
        const triple = bonds.some((b) => b.order === 3);
        for (let x = 0; x < dirs.length; x++)
          for (let y = x + 1; y < dirs.length; y++) {
            const d = Math.abs(dirs[x]! - dirs[y]!) % 360;
            const gap = Math.min(d, 360 - d);
            if (triple) expect(gap).toBeCloseTo(180, 5);
            else if (dirs.length <= 3) expect(gap).toBeGreaterThan(119);
            else expect(gap).toBeGreaterThan(89);
          }
      });
    }
  });
});
