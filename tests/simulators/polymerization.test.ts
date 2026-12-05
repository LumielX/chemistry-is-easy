import { describe, expect, it } from 'vitest';
import { parseFormula } from '@/lib/chemistry-engine/formula/parse';
import { MONOMERS } from '@/lib/chemistry-engine/data/monomers';
import { polymerize } from '@/lib/chemistry-engine/polymer';
import { NONE, POLYMER_PRESETS, STRUCTURE_NOTES, equationText, repeatUnitText } from '@/lib/simulators/polymerization';

const atoms = (text: string) => {
  const r = parseFormula(text.replace(/[-=]/g, ''));
  if (!r.ok) throw new Error(text);
  return r.value.counts;
};

describe('polymerization simulator helpers', () => {
  it('every preset polymerises, and the drawn repeat unit has the atoms of the engine formula', () => {
    for (const p of POLYMER_PRESETS) {
      const ids = p.monomers.filter((m) => m !== NONE);
      const r = polymerize(ids, 10);
      expect(r.ok, p.id).toBe(true);
      if (r.ok) expect(atoms(repeatUnitText(ids, r.value)), p.id).toEqual(atoms(r.value.repeatUnitFormula));
    }
  });

  it('every valid one- or two-monomer choice draws a repeat unit with the right atoms', () => {
    const ids = MONOMERS.map((m) => m.id);
    let valid = 0;
    for (const a of ids)
      for (const b of [NONE, ...ids]) {
        const pick = b === NONE ? [a] : [a, b];
        const r = polymerize(pick, 5);
        if (!r.ok) continue;
        valid++;
        expect(atoms(repeatUnitText(pick, r.value)), pick.join('+')).toEqual(atoms(r.value.repeatUnitFormula));
      }
    expect(valid).toBeGreaterThan(15);
  });

  it('the equation counts the small molecule per repeat unit (2n for two monomers, n for one) and none for addition', () => {
    const nylon = polymerize(['hexanedioic-acid', 'hexane-1,6-diamine'], 10);
    const pla = polymerize(['lactic-acid'], 10);
    const pe = polymerize(['ethene'], 10);
    if (!nylon.ok || !pla.ok || !pe.ok) throw new Error('presets');
    expect(equationText(['hexanedioic-acid', 'hexane-1,6-diamine'], nylon.value)).toBe('n HOOC(CH₂)₄COOH + n H₂N(CH₂)₆NH₂ → [–CO(CH₂)₄CO–NH(CH₂)₆NH–]ₙ + 2n H₂O');
    expect(equationText(['lactic-acid'], pla.value)).toMatch(/\+ n H₂O$/);
    expect(equationText(['ethene'], pe.value)).toBe('n CH₂=CH₂ → [–CH₂–CH₂–]ₙ');
  });

  it('the network structure is the thermoset one and mentions vulcanization', () => {
    expect(STRUCTURE_NOTES.network.textTh).toMatch(/เทอร์มอเซต/);
    expect(STRUCTURE_NOTES.network.textTh).toMatch(/วัลคาไนเซชัน/);
    expect(STRUCTURE_NOTES.linear.textTh).toMatch(/เทอร์มอพลาสติก/);
  });
});
