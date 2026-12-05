import { describe, expect, it } from 'vitest';
import { balanceRedox } from '@/lib/chemistry-engine/redox';

const ok = <T>(r: { ok: true; value: T } | { ok: false; reasonTh: string }): T => {
  if (!r.ok) throw new Error(r.reasonTh);
  return r.value;
};

describe('balanceRedox', () => {
  it('MnO4⁻ + Fe²⁺ in acid', () => {
    const r = ok(balanceRedox('MnO4^- + Fe^2+ -> Mn^2+ + Fe^3+', 'acid'));
    expect(r.result).toBe('MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O');
    expect(r.oxidizing).toBe('MnO₄⁻');
    expect(r.reducing).toBe('Fe²⁺');
    expect(r.electrons).toBe(5);
    expect(r.checkedByBalancer).toBe(true);
  });

  it('Cr2O7²⁻ + Fe²⁺ in acid', () => {
    expect(ok(balanceRedox('Cr2O7^2- + Fe^2+ -> Cr^3+ + Fe^3+', 'acid')).result).toBe('Cr₂O₇²⁻ + 6Fe²⁺ + 14H⁺ → 2Cr³⁺ + 6Fe³⁺ + 7H₂O');
  });

  it('Cu + NO3⁻ in acid', () => {
    expect(ok(balanceRedox('Cu + NO3^- -> Cu^2+ + NO', 'acid')).result).toBe('3Cu + 2NO₃⁻ + 8H⁺ → 3Cu²⁺ + 2NO + 4H₂O');
  });

  it('MnO4⁻ + I⁻ in base', () => {
    expect(ok(balanceRedox('MnO4^- + I^- -> MnO2 + I2', 'base')).result).toBe('2MnO₄⁻ + 6I⁻ + 4H₂O → 2MnO₂ + 3I₂ + 8OH⁻');
  });

  it('disproportionation: Cl2 → Cl⁻ + ClO3⁻ in base', () => {
    const r = ok(balanceRedox('Cl2 -> Cl^- + ClO3^-', 'base'));
    expect(r.result).toBe('3Cl₂ + 6OH⁻ → 5Cl⁻ + ClO₃⁻ + 3H₂O');
    expect(r.oxidizing).toBe('Cl₂');
    expect(r.reducing).toBe('Cl₂');
  });

  it('shows both methods step by step', () => {
    const r = ok(balanceRedox('MnO4^- + Fe^2+ -> Mn^2+ + Fe^3+', 'acid'));
    expect(r.halfSteps.length).toBeGreaterThanOrEqual(6);
    expect(r.halfSteps.map((s) => s.titleTh).join(' ')).toMatch(/อิเล็กตรอน/);
    expect(r.oxidationNumberSteps.length).toBeGreaterThanOrEqual(3);
    expect(r.oxidationNumberSteps[0]!.equation).toMatch(/\+7 → \+2/);
    expect(r.oxidationNumberSteps.at(-1)!.equation).toBe(r.result);
    expect(r.halfSteps.at(-1)!.equation).toBe(r.result);
  });

  it('ignores H⁺, OH⁻ and H2O typed by the learner and adds them itself', () => {
    expect(ok(balanceRedox('MnO4^- + Fe^2+ + H^+ -> Mn^2+ + Fe^3+ + H2O', 'acid')).result).toBe('MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O');
  });

  it('refuses a reaction with no change of oxidation number, and a bad equation', () => {
    const r = balanceRedox('Ag^+ + Cl^- -> AgCl', 'acid');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reasonTh).toMatch(/ไม่มีธาตุที่เลขออกซิเดชันเปลี่ยน/);
    expect(balanceRedox('MnO4^- +', 'acid').ok).toBe(false);
  });
});

describe('electrons after simplifying', () => {
  it('Cl2 disproportionation transfers 5 electrons in the simplest equation', () => {
    const r = balanceRedox('Cl2 -> Cl^- + ClO3^-', 'base');
    expect(r.ok && r.value.electrons).toBe(5);
  });
});

describe('cross-check with the chapter 6 balancer', () => {
  it.each([
    ['MnO4^- + Fe^2+ -> Mn^2+ + Fe^3+', 'acid'],
    ['Cr2O7^2- + Fe^2+ -> Cr^3+ + Fe^3+', 'acid'],
    ['Cu + NO3^- -> Cu^2+ + NO', 'acid'],
    ['MnO4^- + I^- -> MnO2 + I2', 'base'],
    ['Cl2 -> Cl^- + ClO3^-', 'base'],
    ['H2O2 + Fe^2+ -> Fe^3+ + H2O', 'acid'],
  ] as const)('%s (%s) gives the same coefficients', (eq, medium) => {
    const r = balanceRedox(eq, medium);
    expect(r.ok && r.value.checkedByBalancer, eq).toBe(true);
  });
});

describe('oxygen as the changing element', () => {
  it('MnO4⁻ + H2O2 → Mn²⁺ + O2 in acid; H2O2 + Fe²⁺ → Fe³⁺ + H2O in acid', () => {
    const a = balanceRedox('MnO4^- + H2O2 -> Mn^2+ + O2', 'acid');
    expect(a.ok && a.value.result).toBe('2MnO₄⁻ + 5H₂O₂ + 6H⁺ → 2Mn²⁺ + 5O₂ + 8H₂O');
    const b = balanceRedox('H2O2 + Fe^2+ -> Fe^3+ + H2O', 'acid');
    expect(b.ok && b.value.result).toBe('H₂O₂ + 2Fe²⁺ + 2H⁺ → 2Fe³⁺ + 2H₂O');
  });
});

describe('M.5 review: a correct result is never reported as a mismatch', () => {
  it('MnO4⁻ + H2O2: the chapter 6 balancer finds many solutions, so the check says "not unique", not "different"', () => {
    const r = balanceRedox('MnO4^- + H2O2 -> Mn^2+ + O2', 'acid');
    expect(r.ok && r.value.balancerCheck).toBe('not-unique');
    const f = balanceRedox('MnO4^- + Fe^2+ -> Mn^2+ + Fe^3+', 'acid');
    expect(f.ok && f.value.balancerCheck).toBe('same');
  });
});
