import { describe, expect, it } from 'vitest';
import { nameStructure } from '@/lib/chemistry-engine/organic/name';
import { validateStructure } from '@/lib/chemistry-engine/organic/structure';
import { GROUP_TH, NAMER_PRESETS, SUBSTITUENT_TH, pubchemNameOf } from '@/lib/simulators/iupac-namer';

describe('iupac-namer presets and labels', () => {
  it('every preset is a valid structure, and English labels equal the name the namer gives', () => {
    for (const p of NAMER_PRESETS) {
      expect(validateStructure(p.structure).ok, p.id).toBe(true);
      const r = nameStructure(p.structure);
      expect(r.ok, p.id).toBe(true);
      if (r.ok && /^[a-z0-9,-]+$/.test(p.label)) expect(r.value.name).toBe(p.label);
    }
  });

  it('the but-2-ene preset carries the geometric-isomer note (supplement, D-027)', () => {
    const p = NAMER_PRESETS.find((x) => x.id === 'but-2-ene')!;
    const r = nameStructure(p.structure);
    expect(r.ok && r.value.mayHaveGeometricIsomers).toBe(true);
  });

  it('PubChem names are shown only where they differ from the systematic name', () => {
    expect(pubchemNameOf('ethanoic acid')).toBe('acetic acid');
    expect(pubchemNameOf('ethyl ethanoate')).toBe('ethyl acetate');
    expect(pubchemNameOf('propene')).toBe('prop-1-ene');
    expect(pubchemNameOf('butan-2-ol')).toBeNull();
  });

  it('every control option has a Thai label', () => {
    expect(Object.keys(GROUP_TH)).toHaveLength(9);
    expect(Object.keys(SUBSTITUENT_TH)).toHaveLength(6);
  });
});
