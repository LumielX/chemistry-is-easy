import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ELECTROLYSIS_SETUPS } from '@/lib/chemistry-engine/data/electrolysis-setups';
import { HALF_CELLS } from '@/lib/chemistry-engine/data/reduction-potentials';

describe('electrolysis simulator', () => {
  it('every set-up names its products from one source, with no Faraday mass calculation', () => {
    for (const s of ELECTROLYSIS_SETUPS) {
      expect(s.source.accessed, s.id).toBe('2026-12-05');
      expect(s.anodeProductTh.length, s.id).toBeGreaterThan(0);
      expect(s.cathodeProductTh.length, s.id).toBeGreaterThan(0);
    }
    const src = readFileSync('components/simulators/labs/Electrolysis.tsx', 'utf8');
    expect(src).not.toMatch(/96[ ,]?4|ฟาราเดย์ ×|massFromCharge|<input/);
  });

  it('plating puts the object at the cathode; concentrated and very dilute brine differ at the anode (D-025)', () => {
    const plating = ELECTROLYSIS_SETUPS.find((s) => s.kind === 'plating')!;
    expect(plating.cathodeTh).toMatch(/ชิ้นงาน/);
    const conc = ELECTROLYSIS_SETUPS.find((s) => s.id === 'brine-concentrated')!;
    const dil = ELECTROLYSIS_SETUPS.find((s) => s.id === 'brine-dilute')!;
    expect(conc.anodeProductTh).toMatch(/คลอรีน/);
    expect(dil.anodeProductTh).toMatch(/ออกซิเจน/);
  });
});

describe('galvanic-cell simulator', () => {
  it('has no concentration input (standard conditions only)', () => {
    const src = readFileSync('components/simulators/labs/GalvanicCell.tsx', 'utf8');
    expect(src).not.toMatch(/ความเข้มข้น|concentration|<Slider/);
    expect(HALF_CELLS.filter((h) => h.inPicker).length).toBeGreaterThanOrEqual(15);
  });
});
