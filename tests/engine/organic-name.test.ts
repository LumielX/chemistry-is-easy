/**
 * IUPAC names checked against PubChem (PUG REST, property IUPACName and
 * MolecularFormula, one request per compound, accessed 2026-12-05; table in
 * docs/research/ch12.md T3). The namer gives systematic names (D-027): where
 * PubChem prints a retained name (acetic acid …) or keeps a locant the IUPAC
 * 2013 rules drop (prop-1-ene), the row also gives the namer's name, and
 * `pubchemNameOf` must return PubChem's form.
 */
import { describe, expect, it } from 'vitest';
import { CHECKS } from '@/lib/chemistry-engine/checks';
import { nameStructure } from '@/lib/chemistry-engine/organic/name';
import { molecularFormula, parseStructureSpec, type OrganicStructure } from '@/lib/chemistry-engine/organic/structure';
import { pubchemNameOf } from '@/lib/simulators/iupac-namer';

const spec = (t: string): OrganicStructure => {
  const r = parseStructureSpec(t);
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

// [CID, structure, PubChem IUPAC name, PubChem formula, namer's name when it differs]
const ROWS: [number, string, string, string, string?][] = [
  [297, 'C1', 'methane', 'CH4'],
  [6324, 'C2', 'ethane', 'C2H6'],
  [6334, 'C3', 'propane', 'C3H8'],
  [7843, 'C4', 'butane', 'C4H10'],
  [8003, 'C5', 'pentane', 'C5H12'],
  [8058, 'C6', 'hexane', 'C6H14'],
  [8900, 'C7', 'heptane', 'C7H16'],
  [356, 'C8', 'octane', 'C8H18'],
  [8141, 'C9', 'nonane', 'C9H20'],
  [15600, 'C10', 'decane', 'C10H22'],
  [6360, 'C3 Me2', '2-methylpropane', 'C4H10'],
  [6556, 'C4 Me2', '2-methylbutane', 'C5H12'],
  [10041, 'C3 Me2 Me2', '2,2-dimethylpropane', 'C5H12'],
  [7892, 'C5 Me2', '2-methylpentane', 'C6H14'],
  [7282, 'C5 Me3', '3-methylpentane', 'C6H14'],
  [6403, 'C4 Me2 Me2', '2,2-dimethylbutane', 'C6H14'],
  [6589, 'C4 Me2 Me3', '2,3-dimethylbutane', 'C6H14'],
  [12048, 'C5 Et3', '3-ethylpentane', 'C7H16'],
  [10907, 'C5 Me2 Me2 Me4', '2,2,4-trimethylpentane', 'C8H18'],
  [11863, 'C5 Et3 Me2', '3-ethyl-2-methylpentane', 'C8H18'],
  [6327, 'C1 Cl1', 'chloromethane', 'CH3Cl'],
  [6344, 'C1 Cl1 Cl1', 'dichloromethane', 'CH2Cl2'],
  [6212, 'C1 Cl1 Cl1 Cl1', 'chloroform', 'CHCl3', 'trichloromethane'],
  [5943, 'C1 Cl1 Cl1 Cl1 Cl1', 'tetrachloromethane', 'CCl4'],
  [6332, 'C2 Br1', 'bromoethane', 'C2H5Br'],
  [7840, 'C3 Br1', '1-bromopropane', 'C3H7Br'],
  [6361, 'C3 Cl2', '2-chloropropane', 'C3H7Cl'],
  [6563, 'C4 Cl2', '2-chlorobutane', 'C4H9Cl'],
  [10485, 'C3 Br2 Me2', '2-bromo-2-methylpropane', 'C4H9Br'],
  [11, 'C2 Cl1 Cl2', '1,2-dichloroethane', 'C2H4Cl2'],
  [11638, 'C1 F1', 'fluoromethane', 'CH3F'],
  [6328, 'C1 I1', 'iodomethane', 'CH3I'],
  [6325, 'C2 =1', 'ethene', 'C2H4'],
  [8252, 'C3 =1', 'prop-1-ene', 'C3H6', 'propene'],
  [7844, 'C4 =1', 'but-1-ene', 'C4H8'],
  [12220, 'C4 =2', 'but-2-ene', 'C4H8'],
  [8255, 'C3 =1 Me2', '2-methylprop-1-ene', 'C4H8'],
  [8004, 'C5 =1', 'pent-1-ene', 'C5H10'],
  [12585, 'C5 =2', 'pent-2-ene', 'C5H10'],
  [11239, 'C4 =1 Me3', '3-methylbut-1-ene', 'C5H10'],
  [6326, 'C2 #1', 'acetylene', 'C2H2', 'ethyne'],
  [6335, 'C3 #1', 'prop-1-yne', 'C3H4', 'propyne'],
  [7846, 'C4 #1', 'but-1-yne', 'C4H6'],
  [10419, 'C4 #2', 'but-2-yne', 'C4H6'],
  [887, 'C1 OH1', 'methanol', 'CH4O'],
  [702, 'C2 OH1', 'ethanol', 'C2H6O'],
  [1031, 'C3 OH1', 'propan-1-ol', 'C3H8O'],
  [3776, 'C3 OH2', 'propan-2-ol', 'C3H8O'],
  [263, 'C4 OH1', 'butan-1-ol', 'C4H10O'],
  [6568, 'C4 OH2', 'butan-2-ol', 'C4H10O'],
  [6560, 'C3 OH1 Me2', '2-methylpropan-1-ol', 'C4H10O'],
  [6386, 'C3 OH2 Me2', '2-methylpropan-2-ol', 'C4H10O'],
  [6276, 'C5 OH1', 'pentan-1-ol', 'C5H12O'],
  [8103, 'C6 OH1', 'hexan-1-ol', 'C6H14O'],
  [8254, 'C1 O1-1', 'methoxymethane', 'C2H6O'],
  [10903, 'C2 O1-1', 'methoxyethane', 'C3H8O'],
  [3283, 'C2 O1-2', 'ethoxyethane', 'C4H10O'],
  [11182, 'C3 O1-1', '1-methoxypropane', 'C4H10O'],
  [712, 'C1 CHO', 'formaldehyde', 'CH2O', 'methanal'],
  [177, 'C2 CHO', 'acetaldehyde', 'C2H4O', 'ethanal'],
  [527, 'C3 CHO', 'propanal', 'C3H6O'],
  [261, 'C4 CHO', 'butanal', 'C4H8O'],
  [6561, 'C3 CHO Me2', '2-methylpropanal', 'C4H8O'],
  [180, 'C3 CO2', 'propan-2-one', 'C3H6O'],
  [6569, 'C4 CO2', 'butan-2-one', 'C4H8O'],
  [7895, 'C5 CO2', 'pentan-2-one', 'C5H10O'],
  [7288, 'C5 CO3', 'pentan-3-one', 'C5H10O'],
  [11251, 'C4 CO2 Me3', '3-methylbutan-2-one', 'C5H10O'],
  [284, 'C1 COOH', 'formic acid', 'CH2O2', 'methanoic acid'],
  [176, 'C2 COOH', 'acetic acid', 'C2H4O2', 'ethanoic acid'],
  [1032, 'C3 COOH', 'propanoic acid', 'C3H6O2'],
  [264, 'C4 COOH', 'butanoic acid', 'C4H8O2'],
  [6590, 'C3 COOH Me2', '2-methylpropanoic acid', 'C4H8O2'],
  [300, 'C2 COOH Cl2', '2-chloroacetic acid', 'C2H3ClO2', 'chloroethanoic acid'],
  [7865, 'C1 COO-1', 'methyl formate', 'C2H4O2', 'methyl methanoate'],
  [6584, 'C2 COO-1', 'methyl acetate', 'C3H6O2', 'methyl ethanoate'],
  [8857, 'C2 COO-2', 'ethyl acetate', 'C4H8O2', 'ethyl ethanoate'],
  [7997, 'C2 COO-3', 'propyl acetate', 'C5H10O2', 'propyl ethanoate'],
  [7749, 'C3 COO-2', 'ethyl propanoate', 'C5H10O2'],
  [12180, 'C4 COO-1', 'methyl butanoate', 'C5H10O2'],
  [6329, 'C1 NH2-1', 'methanamine', 'CH5N'],
  [6341, 'C2 NH2-1', 'ethanamine', 'C2H7N'],
  [7852, 'C3 NH2-1', 'propan-1-amine', 'C3H9N'],
  [6363, 'C3 NH2-2', 'propan-2-amine', 'C3H9N'],
  [8007, 'C4 NH2-1', 'butan-1-amine', 'C4H11N'],
  [713, 'C1 CONH2', 'formamide', 'CH3NO', 'methanamide'],
  [178, 'C2 CONH2', 'acetamide', 'C2H5NO', 'ethanamide'],
  [6578, 'C3 CONH2', 'propanamide', 'C3H7NO'],
  [10927, 'C4 CONH2', 'butanamide', 'C4H9NO'],
];

describe('names and formulas agree with PubChem (89 compounds, CIDs in the table)', () => {
  it('has every row of the research table', () => {
    expect(ROWS).toHaveLength(89);
    expect(new Set(ROWS.map((r) => r[0])).size).toBe(89);
  });

  it.each(ROWS)('CID %i: %s', (_cid, t, pubchem, formula, ours) => {
    const s = spec(t);
    const r = nameStructure(s);
    if (!r.ok) throw new Error(r.reasonTh);
    expect(r.value.name).toBe(ours ?? pubchem);
    expect(molecularFormula(s)).toBe(formula);
    expect(pubchemNameOf(r.value.name)).toBe(ours ? pubchem : null);
  });
});

describe('the same compound built another way gets the same name', () => {
  it.each([
    ['C4 Me3', '2-methylbutane'],
    ['C3 Et2', '2-methylbutane'],
    ['C4 =3', 'but-1-ene'],
    ['C3 =2', 'propene'],
    ['C3 OH3', 'propan-1-ol'],
    ['C3 Me1 Me1', '2-methylbutane'],
    ['C4 CO3', 'butan-2-one'],
    ['C1 O1-3', '1-methoxypropane'],
    ['C4 Cl3 Me2', '2-chloro-3-methylbutane'],
    ['C3 =1 Me3', 'but-1-ene'],
  ])('%s → %s', (t, expected) => {
    const r = nameStructure(spec(t));
    if (!r.ok) throw new Error(r.reasonTh);
    expect(r.value.name).toBe(expected);
  });
});

describe('IUPAC 2013 locant rules (P-14.3.4, D-027)', () => {
  it.each([
    ['C3 =1', 'propene'],
    ['C3 #1', 'propyne'],
    ['C3 =1 Cl3', '3-chloroprop-1-ene'],
    ['C3 =1 OH3', 'prop-2-en-1-ol'],
    ['C2 OH1 Cl2', '2-chloroethan-1-ol'],
    ['C2 COOH Cl2 Cl2', 'dichloroethanoic acid'],
    ['C2 COOH Cl2 Cl2 Cl2', 'trichloroethanoic acid'],
    ['C2 CHO Cl2 Cl2', '2,2-dichloroethanal'],
    ['C2 =1 Cl1', 'chloroethene'],
    ['C3 CO2', 'propan-2-one'],
  ])('%s → %s', (t, expected) => {
    const r = nameStructure(spec(t));
    if (!r.ok) throw new Error(r.reasonTh);
    expect(r.value.name).toBe(expected);
  });
});

describe('parseStructureSpec and CHECKS.organicMolarMass', () => {
  it('rejects unknown tokens', () => {
    expect(parseStructureSpec('C3 Xx2').ok).toBe(false);
    expect(parseStructureSpec('propane').ok).toBe(false);
  });

  it('molar mass of ethyl ethanoate C4H8O2 from the same atomic masses as molarMass', () => {
    expect(CHECKS.organicMolarMass!({ structure: 'C2 COO-2' })).toBeCloseTo(CHECKS.molarMass!({ formula: 'C4H8O2' }), 9);
    expect(() => CHECKS.organicMolarMass!({ structure: 'C3 =1 #2' })).toThrow();
  });
});
