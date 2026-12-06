/**
 * Fixes from the M.6 checkpoint review (D-030). Each test failed before its fix.
 */
import { describe, expect, it } from 'vitest';
import { condensedFormula } from '@/lib/chemistry-engine/organic/draw';
import { nameStructure } from '@/lib/chemistry-engine/organic/name';
import { molecularFormula, parseStructureSpec, validateStructure, type FunctionalGroup, type OrganicStructure } from '@/lib/chemistry-engine/organic/structure';
import { parseFormula } from '@/lib/chemistry-engine/formula/parse';
import { polymerize } from '@/lib/chemistry-engine/polymer';
import { resizeChain } from '@/lib/simulators/iupac-namer';

const spec = (t: string): OrganicStructure => {
  const r = parseStructureSpec(t);
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};
const nameOf = (t: string) => {
  const r = nameStructure(spec(t));
  return r.ok ? r.value.name : `refused: ${r.reasonTh}`;
};
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const atoms = (text: string) => {
  const plain = text.replace(/[₀-₉]/g, (d) => String(SUB.indexOf(d))).replace(/[=≡]/g, '');
  const r = parseFormula(plain);
  if (!r.ok) throw new Error(`${text}: ${r.error.messageTh}`);
  return r.value.counts;
};

describe('C1: the condensed formula has the same atoms as the molecular formula', () => {
  it('for every accepted structure up to 5 carbons with one substituent', () => {
    const groups: FunctionalGroup[] = ['none', 'alcohol', 'ether', 'aldehyde', 'ketone', 'carboxylic-acid', 'ester', 'amine', 'amide'];
    let checked = 0;
    for (let n = 1; n <= 5; n++)
      for (const group of groups)
        for (let gp = 1; gp <= n; gp++)
          for (const partner of group === 'ether' || group === 'ester' ? [1, 2, 3, 4] : [undefined])
            for (const sub of [null, ...Array.from({ length: n }, (_, i) => ({ kind: 'methyl' as const, position: i + 1 })), { kind: 'chloro' as const, position: 1 }]) {
              const s: OrganicStructure = { chainLength: n, group, groupPosition: gp, ...(partner ? { groupPartnerLength: partner } : {}), substituents: sub ? [sub] : [] };
              const r = nameStructure(s);
              if (!r.ok) continue;
              checked++;
              expect(atoms(condensedFormula(s, r.value.principalChain)), `${JSON.stringify(s)} ${r.value.name}`).toEqual(atoms(molecularFormula(s)));
            }
    expect(checked).toBeGreaterThan(300);
  });

  it('methoxyethane built from the methyl side is CH₃CH₂OCH₃, not ethoxyethane', () => {
    const s = spec('C1 O1-2');
    const r = nameStructure(s);
    if (!r.ok) throw new Error(r.reasonTh);
    expect(r.value.name).toBe('methoxyethane');
    expect(condensedFormula(s, r.value.principalChain)).toBe('CH₃CH₂OCH₃');
  });
});

describe('C2: an aldehyde with the C=C at C1 (a ketene) is refused', () => {
  it.each(['C3 =1 CHO', 'C2 =1 CHO'])('%s', (t) => {
    expect(validateStructure(spec(t)).ok).toBe(false);
  });
});

describe('I1: no hyphen between prefixes when locants are dropped', () => {
  it.each([
    ['C1 Cl1 Br1', 'bromochloromethane'],
    ['C2 COOH Cl2 Br2', 'bromochloroethanoic acid'],
    ['C2 COO-1 Cl2 Br2', 'methyl bromochloroethanoate'],
    ['C1 Cl1 F1 Br1 I1', 'bromochlorofluoroiodomethane'],
  ])('%s → %s', (t, want) => {
    expect(nameOf(t)).toBe(want);
  });
});

describe('I2: an ether with equal-length sides and O not at an end is refused (needs a branched alkoxy name)', () => {
  it.each(['C3 O2-3', 'C4 O2-4'])('%s', (t) => {
    expect(nameOf(t)).toMatch(/^refused: .*ยังไม่รองรับ/);
  });
  it('symmetric ethers at the end still work', () => {
    expect(nameOf('C2 O1-2')).toBe('ethoxyethane');
    expect(nameOf('C3 O1-3')).toBe('1-propoxypropane');
  });
});

describe('I3: polymer pairs', () => {
  it('the same monomer picked twice is the same as once', () => {
    const a = polymerize(['ethene', 'ethene'], 10);
    const b = polymerize(['ethene'], 10);
    expect(a.ok && b.ok && a.value.repeatUnitFormula === b.value.repeatUnitFormula).toBe(true);
  });
  it('two different amino acids are "not supported yet", not "cannot form a chain"', () => {
    const r = polymerize(['glycine', 'alanine'], 10);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reasonTh).toMatch(/ยังไม่รองรับ/);
      expect(r.reasonTh).not.toMatch(/ต่อกันเป็นสายยาวไม่ได้/);
    }
  });
});

describe('I4: the numbering step for a terminal group with a multiple bond', () => {
  it('says C1 is the carbon of the group', () => {
    const r = nameStructure(spec('C4 =3 COOH'));
    if (!r.ok) throw new Error(r.reasonTh);
    expect(r.value.name).toBe('but-3-enoic acid');
    expect(r.value.steps.join(' ')).toMatch(/ตำแหน่งที่ 1 เสมอ/);
    expect(r.value.steps.join(' ')).not.toMatch(/พันธะคู่ได้ตำแหน่งต่ำสุด/);
  });
});

describe('I5: shrinking the chain keeps every position on the chain', () => {
  it('clamps substituents, the group and the multiple bond', () => {
    const s = resizeChain(spec('C6 =5 OH5 Me6 Cl4'), 3);
    expect(s.chainLength).toBe(3);
    expect(s.multipleBond?.position).toBeLessThanOrEqual(2);
    expect(s.groupPosition).toBeLessThanOrEqual(3);
    for (const x of s.substituents) expect(x.position).toBeLessThanOrEqual(3);
  });
  it('a ketone stays off the chain ends', () => {
    const s = resizeChain(spec('C6 CO5'), 3);
    expect(s.groupPosition).toBe(2);
  });
});

describe('M4: refusing a group on a multiple-bond carbon does not call ethers unstable', () => {
  it('methoxyethene is "not supported", without "ไม่เสถียร"', () => {
    const r = validateStructure(spec('C2 O1-1 =1'));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reasonTh).not.toMatch(/ไม่เสถียร/);
  });
});

describe('M3: before any base, every metal reads the amount stated in the problem', async () => {
  const { SCENARIOS } = await import('@/lib/chemistry-engine/data/treatment-scenarios');
  const { solveTreatment } = await import('@/lib/chemistry-engine/treatment');
  it.each(SCENARIOS.map((s) => [s.id, s] as const))('%s', (_id, s) => {
    const r = solveTreatment(s, []);
    if (!r.ok) throw new Error(r.reasonTh);
    for (const m of s.metals) expect(r.value.remainingMgPerL[m.id]).toBeCloseTo(m.mgPerL, 6);
  });
});
