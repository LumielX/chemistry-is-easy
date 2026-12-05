import { describe, expect, it } from 'vitest';
import { EQUILIBRIUM_SYSTEMS, HYPOTHETICAL_SYSTEM as SYS, type EquilibriumSystem } from '@/lib/chemistry-engine/data/equilibria';
import { reactionQuotient } from '@/lib/chemistry-engine/equilibrium';
import { applyChange, initialState, trendCurve } from '@/lib/simulators/le-chatelier';

const ok = <T>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('le-chatelier simulator', () => {
  const s0 = ok(initialState(SYS));

  it('starts at equilibrium at the first listed temperature', () => {
    expect(s0.T).toBe(SYS.ks[0]!.T);
    expect(reactionQuotient(SYS.equation, s0.conc)).toBeCloseTo(s0.K, 8);
  });

  it('adding a reactant: Q < K and the arrow points forward; the new state is back at K', () => {
    const o = ok(applyChange(SYS, s0, { kind: 'add', species: 'A', amount: 0.5 }));
    expect(o.Q).toBeLessThan(o.K);
    expect(o.direction).toBe('forward');
    expect(reactionQuotient(SYS.equation, o.next!)).toBeCloseTo(o.K, 8);
    expect(o.explanationTh).toMatch(/Q < K/);
  });

  it('adding a product: Q > K and the arrow points back', () => {
    const o = ok(applyChange(SYS, s0, { kind: 'add', species: 'B', amount: 0.5 }));
    expect(o.Q).toBeGreaterThan(o.K);
    expect(o.direction).toBe('reverse');
  });

  it('halving the volume shifts toward fewer gas moles (A ⇌ 2B: to the left)', () => {
    const o = ok(applyChange(SYS, s0, { kind: 'volume', factor: 0.5 }));
    expect(o.direction).toBe('reverse');
    expect(o.explanationTh).toMatch(/น้อยกว่า/);
  });

  it('temperature uses only K values the data lists; otherwise direction only (no van ’t Hoff)', () => {
    const listed = ok(applyChange(SYS, s0, { kind: 'temperature', T: 400 }));
    expect(listed.K).toBe(2);
    expect(listed.direction).toBe('forward'); // endothermic, heated
    expect(listed.next).not.toBeNull();
    const unlisted = ok(applyChange(SYS, s0, { kind: 'temperature', T: 350 }));
    expect(unlisted.next).toBeNull();
    expect(Number.isNaN(unlisted.K)).toBe(true);
    expect(unlisted.direction).toBe('forward');
    expect(unlisted.explanationTh).toMatch(/เพียงทิศทาง/);
  });

  it('a catalyst does not shift the equilibrium', () => {
    const o = ok(applyChange(SYS, s0, { kind: 'catalyst' }));
    expect(o.direction).toBe('none');
    expect(o.next).toEqual(s0.conc);
  });

  it('the trend curve jumps at t = 1 and ends at the new value', () => {
    const c = trendCurve(1, 2, 1.5);
    expect(c[1]).toEqual([1, 1]);
    expect(c[2]).toEqual([1, 2]);
    expect(c.at(-1)![1]).toBeCloseTo(1.5, 2);
  });

  it('every system: K values increase in temperature order and match the ΔH sign; hypothetical ones say so; real ones have a source', () => {
    for (const sys of EQUILIBRIUM_SYSTEMS as EquilibriumSystem[]) {
      for (let i = 1; i < sys.ks.length; i++) {
        expect(sys.ks[i]!.T, sys.id).toBeGreaterThan(sys.ks[i - 1]!.T);
        const rises = sys.ks[i]!.K > sys.ks[i - 1]!.K;
        expect(rises, `${sys.id}: K should ${sys.deltaH === 'endothermic' ? 'rise' : 'fall'} with T`).toBe(sys.deltaH === 'endothermic');
      }
      if (sys.hypothetical) expect(sys.labelTh, sys.id).toMatch(/สมมุติ/);
      else expect(sys.source?.accessed, sys.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(initialState(sys).ok, sys.id).toBe(true);
    }
  });
});
