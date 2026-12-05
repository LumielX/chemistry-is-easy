import { describe, expect, it } from 'vitest';
import { balanceRedox } from '@/lib/chemistry-engine/redox';
import { REDOX_PRESETS, statesOf } from '@/lib/simulators/redox-balancer';

describe('redox-balancer simulator', () => {
  it('every preset balances, shows both methods step by step, and agrees with the chapter 6 balancer', () => {
    for (const p of REDOX_PRESETS) {
      const r = balanceRedox(p.equation, p.medium);
      expect(r.ok, p.id).toBe(true);
      if (!r.ok) continue;
      expect(r.value.halfSteps.length, p.id).toBeGreaterThanOrEqual(6);
      expect(r.value.oxidationNumberSteps.length, p.id).toBe(3);
      expect(r.value.checkedByBalancer, p.id).toBe(true);
    }
  });

  it('lists the oxidation number of every atom, and marks an average', () => {
    const s = statesOf([{ formula: 'MnO4^-' }, { formula: 'Fe3O4' }]);
    expect(s[0]!.text).toBe('Mn +7, O −2');
    expect(s[1]!.text).toMatch(/Fe \+8\/3 \(ค่าเฉลี่ย\)/);
    expect(s[1]!.hasAverage).toBe(true);
  });
});
