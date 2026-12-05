import { describe, expect, it } from 'vitest';
import { GAS_LAWS, applyChange, gasCurve, gasSummary, initialGas, type GasLawId } from '@/lib/simulators/gas-laws';
import { R_ATM } from '@/lib/chemistry-engine/gas';

describe('gas-laws simulator', () => {
  it('starts at 1 mol, 1 atm, 273 K (D-021: K = °C + 273) with V from PV = nRT', async () => {
    const s = initialGas();
    expect(s.T).toBe(273);
    const { CONSTANTS } = await import('@/lib/chemistry-engine/data/constants');
    const { CELSIUS_OFFSET } = await import('@/lib/simulators/gas-laws');
    expect(CELSIUS_OFFSET).toBe(CONSTANTS.CELSIUS_OFFSET_COURSE.value);
    expect(s.V).toBeCloseTo(R_ATM * 273, 12);
  });

  it('notes that real gases deviate at high pressure or low temperature (threshold set by the tool, D-020)', async () => {
    const { realGasNote } = await import('@/lib/simulators/gas-laws');
    expect(realGasNote(initialGas())).toBeNull();
    expect(realGasNote({ ...initialGas(), P: 4.5 })).toMatch(/แก๊สจริง/);
    expect(realGasNote({ ...initialGas(), T: 120 })).toMatch(/แก๊สจริง/);
  });

  it.each([
    ['boyle', 'P', 2, ['n', 'T'], 'V'],
    ['charles', 'T', 546, ['n', 'P'], 'V'],
    ['gay-lussac', 'T', 546, ['n', 'V'], 'P'],
    ['avogadro', 'n', 2, ['P', 'T'], 'V'],
  ] as const)('%s: changing %s keeps the locked variables and moves the dependent one', (law, key, value, locked, dependent) => {
    const s0 = initialGas();
    const s1 = applyChange(s0, law as GasLawId, key, value);
    for (const k of locked) expect(s1[k], k).toBe(s0[k]);
    expect(s1[key]).toBe(value);
    expect(s1[dependent]).not.toBeCloseTo(s0[dependent], 6);
    // always on the ideal-gas surface
    expect(s1.P * s1.V).toBeCloseTo(s1.n * R_ATM * s1.T, 9);
  });

  it('every law lists which variables it holds constant and which one the learner moves', () => {
    for (const law of GAS_LAWS) {
      expect(law.locked.length + law.inputs.length + 1, law.id).toBe(4);
      expect(law.inputs).not.toContain(law.dependent);
    }
  });

  it('refuses to change a locked variable', () => {
    const s0 = initialGas();
    expect(applyChange(s0, 'boyle', 'T', 500)).toEqual(s0);
  });

  it('gives the graph each law is known for', () => {
    const boyle = gasCurve(initialGas(), 'boyle');
    expect(boyle.xKey).toBe('V');
    expect(boyle.yKey).toBe('P');
    // P × V constant along Boyle's curve
    const pv = boyle.points.map(([v, p]) => v * p);
    expect(Math.max(...pv) - Math.min(...pv)).toBeLessThan(1e-9);
    const charles = gasCurve(initialGas(), 'charles');
    expect(charles.xKey).toBe('T');
    // V / T constant along Charles's line
    const vt = charles.points.map(([t, v]) => v / t);
    expect(Math.max(...vt) - Math.min(...vt)).toBeLessThan(1e-12);
  });

  it('summarises the state with units and the law in words', () => {
    const text = gasSummary(applyChange(initialGas(), 'boyle', 'P', 2), 'boyle');
    expect(text).toMatch(/2\.00 atm/);
    expect(text).toMatch(/บอยล์/);
    expect(text).toMatch(/273\.0 K \(0\.0 °C\)/);
  });
});
