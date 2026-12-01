/** One row of the generated element table. Energies in kJ/mol are converted from PubChem's eV. */
export interface ElementRecord {
  z: number;
  symbol: string;
  nameEn: string;
  nameTh: string | null;
  /** IUPAC CIAAW abridged (or conventional) standard atomic weight; null when none is assigned. */
  atomicWeight: number | null;
  electronConfiguration: string;
  /** Pauling scale, as published by PubChem. */
  electronegativity: number | null;
  ionizationEnergyEv: number | null;
  /** First ionization energy, kJ/mol. */
  ionizationEnergy: number | null;
  electronAffinityEv: number | null;
  /** kJ/mol. */
  electronAffinity: number | null;
  standardState: string | null;
  groupBlock: string;
}
