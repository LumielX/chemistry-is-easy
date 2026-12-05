import { describe, expect, it } from 'vitest';
import { averageBetween, energyDiagram, energySummary, tangentAt, valueAt, type Point } from '@/lib/simulators/rate-graph';

const ok = <T>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

// A straight fall of 0.01 mol/dm³ per s from 0.5: every rate is 0.01.
const line: Point[] = Array.from({ length: 11 }, (_, i) => [i * 5, 0.5 - 0.01 * i * 5]);

describe('rate-graph helpers', () => {
  it('reads values between data points on straight joins', () => {
    expect(valueAt(line, 7.5)).toBeCloseTo(0.425, 12);
    expect(valueAt(line, 0)).toBe(0.5);
  });

  it('average rate between two times, divided by the coefficient', () => {
    expect(ok(averageBetween(line, 0, 20, 1)).rate).toBeCloseTo(0.01, 12);
    expect(ok(averageBetween(line, 0, 20, 2)).rate).toBeCloseTo(0.005, 12);
    expect(averageBetween(line, 0, 60, 1).ok).toBe(false);
    expect(averageBetween(line, 20, 20, 1).ok).toBe(false);
  });

  it('tangent at a time inside the data gives the slope and a positive rate', () => {
    const t = ok(tangentAt(line, 25, 1, 10));
    expect(t.slope).toBeCloseTo(-0.01, 12);
    expect(t.rate).toBeCloseTo(0.01, 12);
    expect(t.line[0][1]).toBeCloseTo(t.c + 0.1, 12);
  });

  it('a tangent at a time outside the data gives a message instead of a number', () => {
    const r = tangentAt(line, 80, 1, 10);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reasonTh).toMatch(/ระหว่าง/);
  });
});

describe('energy diagram', () => {
  it('shows ΔH, Ea and Ea with a catalyst; the catalyst leaves ΔH unchanged', () => {
    const d = ok(energyDiagram({ deltaH: -50, ea: 80, eaCatalyst: 40 }));
    expect(d.kind).toBe('exothermic');
    const peak = Math.max(...d.path.map((p) => p[1]));
    const peakCat = Math.max(...d.pathCatalyst.map((p) => p[1]));
    expect(peak).toBeCloseTo(80, 6);
    expect(peakCat).toBeCloseTo(40, 6);
    expect(d.path[0]![1]).toBe(0);
    expect(d.path.at(-1)![1]).toBe(-50);
    expect(d.pathCatalyst.at(-1)![1]).toBe(-50);
    const s = energySummary(d);
    expect(s).toMatch(/ΔH = −50/);
    expect(s).toMatch(/Ea = 80/);
    expect(s).toMatch(/Ea เมื่อมีตัวเร่ง = 40/);
  });

  it('endothermic: products above reactants; Ea must exceed ΔH', () => {
    expect(ok(energyDiagram({ deltaH: 30, ea: 90, eaCatalyst: 50 })).kind).toBe('endothermic');
    expect(energyDiagram({ deltaH: 60, ea: 50, eaCatalyst: 40 }).ok).toBe(false);
    expect(energyDiagram({ deltaH: 30, ea: 90, eaCatalyst: 20 }).ok).toBe(false);
  });

  it('a catalyst Ea that is not lower than Ea is refused', () => {
    expect(energyDiagram({ deltaH: -20, ea: 60, eaCatalyst: 60 }).ok).toBe(false);
    expect(energyDiagram({ deltaH: -20, ea: 0, eaCatalyst: 0 }).ok).toBe(false);
  });
});

describe('rate datasets', () => {
  it('a hypothetical dataset says so in its label (D-008, D-022); a measured one has a source', async () => {
    const { RATE_DATASETS } = await import('@/lib/chemistry-engine/data/rate-datasets');
    for (const d of RATE_DATASETS) {
      if (d.hypothetical) expect(d.labelTh, d.id).toMatch(/สมมุติ/);
      else expect(d.source?.accessed, d.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('hypothetical 2A → B: A and B give the same rate once divided by their coefficients', async () => {
    const { HYPOTHETICAL_DATASET: d } = await import('@/lib/chemistry-engine/data/rate-datasets');
    const [a, b] = d.series;
    for (const [t1, t2] of [[0, 20], [10, 40], [25, 60]] as const) {
      const ra = ok(averageBetween(a!.points, t1, t2, a!.coefficient)).rate;
      const rb = ok(averageBetween(b!.points, t1, t2, b!.coefficient)).rate;
      expect(ra).toBeCloseTo(rb, 12);
    }
  });
});
