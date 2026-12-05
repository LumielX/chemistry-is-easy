import { describe, expect, it } from 'vitest';
import { cellPotential } from '@/lib/chemistry-engine/cell';
import type { HalfCell } from '@/lib/chemistry-engine/data/reduction-potentials';

// Test-only table: the shape matters here, the values are checked against the sourced table separately.
const T: HalfCell[] = [
  { id: 'zn', labelTh: 'Zn', oxidized: [{ formula: 'Zn^2+', coef: 1, state: 'aq' }], reduced: [{ formula: 'Zn', coef: 1, state: 's' }], electrons: 2, E: -0.76, electrode: 'Zn' },
  { id: 'cu', labelTh: 'Cu', oxidized: [{ formula: 'Cu^2+', coef: 1, state: 'aq' }], reduced: [{ formula: 'Cu', coef: 1, state: 's' }], electrons: 2, E: 0.34, electrode: 'Cu' },
  { id: 'ag', labelTh: 'Ag', oxidized: [{ formula: 'Ag^+', coef: 1, state: 'aq' }], reduced: [{ formula: 'Ag', coef: 1, state: 's' }], electrons: 1, E: 0.8, electrode: 'Ag' },
  { id: 'h2', labelTh: 'H', oxidized: [{ formula: 'H^+', coef: 2, state: 'aq' }], reduced: [{ formula: 'H2', coef: 1, state: 'g' }], electrons: 2, E: 0, electrode: 'Pt' },
];

const ok = <V>(r: { ok: true; value: V } | { ok: false; reasonTh: string }): V => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('cellPotential', () => {
  it('Zn/Cu: E°cell = E°cathode − E°anode = 1.10 V, spontaneous', () => {
    const c = ok(cellPotential('cu', 'zn', T));
    expect(c.eCell).toBeCloseTo(1.1, 9);
    expect(c.spontaneous).toBe(true);
    expect(c.notation).toBe('Zn(s) | Zn²⁺(aq) || Cu²⁺(aq) | Cu(s)');
    expect(c.reaction).toBe('Cu²⁺ + Zn → Cu + Zn²⁺');
    expect(c.electronFlowTh).toMatch(/Zn.*Cu/);
  });

  it('the other way round is negative and says electricity is needed', () => {
    const c = ok(cellPotential('zn', 'cu', T));
    expect(c.eCell).toBeCloseTo(-1.1, 9);
    expect(c.spontaneous).toBe(false);
    expect(c.noteTh).toMatch(/จ่ายไฟฟ้า/);
  });

  it('electrons are balanced between halves (Cu/Ag: 2Ag⁺)', () => {
    expect(ok(cellPotential('ag', 'cu', T)).reaction).toBe('2Ag⁺ + Cu → 2Ag + Cu²⁺');
  });

  it('a gas couple sits on platinum', () => {
    expect(ok(cellPotential('cu', 'h2', T)).notation).toBe('Pt(s) | H₂(g) | H⁺(aq) || Cu²⁺(aq) | Cu(s)');
  });

  it('unknown or identical half-cells are refused', () => {
    expect(cellPotential('cu', 'xx', T).ok).toBe(false);
    expect(cellPotential('cu', 'cu', T).ok).toBe(false);
  });
});
