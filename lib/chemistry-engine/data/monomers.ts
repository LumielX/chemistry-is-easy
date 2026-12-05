import type { DataSource } from './source';

/**
 * Monomers for the polymerization simulator and CHECKS (chapter 13, PLAN §7.1 #28).
 * Names, formulas and CIDs are PubChem's; which monomers make which polymer, and
 * the small molecule lost, are from Chemguide and Wikipedia (docs/research/ch13.md T2).
 * Starch and cellulose are not listed: see D-028.
 */
export interface Monomer {
  id: string;
  /** Name shown to learners (English IUPAC or common name as printed by the sources). */
  nameEn: string;
  /** PubChem molecular formula. */
  formula: string;
  /** Condensed structural formula; bond marks (- = ≡) are ignored when it is checked against `formula`. */
  display: string;
  cid: number;
  /** Functional groups that take part in polymerisation. */
  groups: { alkene?: boolean; acid?: number; acylChloride?: number; amine?: number; alcohol?: number };
}

export const MONOMERS: readonly Monomer[] = [
  { id: 'ethene', nameEn: 'ethene', formula: 'C2H4', display: 'CH2=CH2', cid: 6325, groups: { alkene: true } },
  { id: 'propene', nameEn: 'propene', formula: 'C3H6', display: 'CH2=CHCH3', cid: 8252, groups: { alkene: true } },
  { id: 'chloroethene', nameEn: 'chloroethene (vinyl chloride)', formula: 'C2H3Cl', display: 'CH2=CHCl', cid: 6338, groups: { alkene: true } },
  { id: 'styrene', nameEn: 'styrene', formula: 'C8H8', display: 'CH2=CHC6H5', cid: 7501, groups: { alkene: true } },
  { id: 'tetrafluoroethene', nameEn: 'tetrafluoroethene', formula: 'C2F4', display: 'CF2=CF2', cid: 8301, groups: { alkene: true } },
  { id: 'isoprene', nameEn: 'isoprene (2-methylbuta-1,3-diene)', formula: 'C5H8', display: 'CH2=C(CH3)CH=CH2', cid: 6557, groups: { alkene: true } },
  { id: 'hexanedioic-acid', nameEn: 'hexanedioic acid', formula: 'C6H10O4', display: 'HOOC(CH2)4COOH', cid: 196, groups: { acid: 2 } },
  { id: 'hexanedioyl-dichloride', nameEn: 'hexanedioyl dichloride', formula: 'C6H8Cl2O2', display: 'ClOC(CH2)4COCl', cid: 61034, groups: { acylChloride: 2 } },
  { id: 'hexane-1,6-diamine', nameEn: 'hexane-1,6-diamine', formula: 'C6H16N2', display: 'H2N(CH2)6NH2', cid: 16402, groups: { amine: 2 } },
  { id: 'terephthalic-acid', nameEn: 'benzene-1,4-dicarboxylic acid (terephthalic acid)', formula: 'C8H6O4', display: 'HOOCC6H4COOH', cid: 7489, groups: { acid: 2 } },
  { id: 'benzene-1,4-diamine', nameEn: 'benzene-1,4-diamine', formula: 'C6H8N2', display: 'H2NC6H4NH2', cid: 7814, groups: { amine: 2 } },
  { id: 'ethane-1,2-diol', nameEn: 'ethane-1,2-diol', formula: 'C2H6O2', display: 'HOCH2CH2OH', cid: 174, groups: { alcohol: 2 } },
  { id: 'lactic-acid', nameEn: '2-hydroxypropanoic acid (lactic acid)', formula: 'C3H6O3', display: 'CH3CH(OH)COOH', cid: 612, groups: { acid: 1, alcohol: 1 } },
  { id: 'glycine', nameEn: 'glycine', formula: 'C2H5NO2', display: 'H2NCH2COOH', cid: 750, groups: { acid: 1, amine: 1 } },
  { id: 'alanine', nameEn: 'alanine', formula: 'C3H7NO2', display: 'H2NCH(CH3)COOH', cid: 5950, groups: { acid: 1, amine: 1 } },
];

export const MONOMER_SOURCES: readonly DataSource[] = [
  {
    title: 'PubChem PUG REST: IUPACName, MolecularFormula, MolecularWeight',
    publisher: 'National Center for Biotechnology Information (NCBI)',
    url: 'https://pubchem.ncbi.nlm.nih.gov/',
    accessed: '2026-12-06',
    fields: ['formula', 'cid'],
  },
  {
    title: 'The polymerisation of alkenes',
    publisher: 'J. Clark, Chemguide',
    url: 'https://www.chemguide.co.uk/organicprops/alkenes/polymerisation.html',
    accessed: '2026-12-06',
    fields: ['groups (alkene monomers)'],
  },
  {
    title: 'Polyamides – nylon and Kevlar',
    publisher: 'J. Clark, Chemguide',
    url: 'https://www.chemguide.co.uk/organicprops/amides/polyamides.html',
    accessed: '2026-12-06',
    fields: ['groups (diacid, diacyl chloride, diamine)'],
  },
  {
    title: 'Polyesters – Terylene and PET',
    publisher: 'J. Clark, Chemguide',
    url: 'https://www.chemguide.co.uk/organicprops/esters/polyesters.html',
    accessed: '2026-12-06',
    fields: ['groups (diol)'],
  },
  {
    title: 'Polylactic acid; Peptide bond',
    publisher: 'Wikipedia (CC BY-SA 4.0)',
    url: 'https://en.wikipedia.org/wiki/Polylactic_acid',
    accessed: '2026-12-06',
    fields: ['groups (lactic acid, amino acids)'],
  },
];
