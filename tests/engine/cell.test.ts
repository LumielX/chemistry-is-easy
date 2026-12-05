import { describe, expect, it } from 'vitest';
import { cellPotential } from '@/lib/chemistry-engine/cell';
import type { HalfCell } from '@/lib/chemistry-engine/data/reduction-potentials';

// Test-only table: the shape matters here, the values are checked against the sourced table separately.
const T: HalfCell[] = [
  { id: 'zn', labelTh: 'Zn', oxidized: [{ formula: 'Zn^2+', coef: 1, state: 'aq' }], reduced: [{ formula: 'Zn', coef: 1, state: 's' }], electrons: 2, E: -0.76, electrode: 'Zn', inPicker: true },
  { id: 'cu', labelTh: 'Cu', oxidized: [{ formula: 'Cu^2+', coef: 1, state: 'aq' }], reduced: [{ formula: 'Cu', coef: 1, state: 's' }], electrons: 2, E: 0.34, electrode: 'Cu', inPicker: true },
  { id: 'ag', labelTh: 'Ag', oxidized: [{ formula: 'Ag^+', coef: 1, state: 'aq' }], reduced: [{ formula: 'Ag', coef: 1, state: 's' }], electrons: 1, E: 0.8, electrode: 'Ag', inPicker: true },
  { id: 'h2', labelTh: 'H', oxidized: [{ formula: 'H^+', coef: 2, state: 'aq' }], reduced: [{ formula: 'H2', coef: 1, state: 'g' }], electrons: 2, E: 0, electrode: 'Pt', inPicker: true },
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

describe('with the sourced E° table (CK-12 23.6.1, D-025)', () => {
  it('Daniell cell 1.10 V and Sn/Ag 0.94 V as printed', async () => {
    expect(ok(cellPotential('cu', 'zn')).eCell).toBeCloseTo(1.1, 9);
    expect(ok(cellPotential('ag', 'sn')).eCell).toBeCloseTo(0.94, 9);
  });

  it('every half-reaction balances in atoms and charge', async () => {
    const { HALF_CELLS } = await import('@/lib/chemistry-engine/data/reduction-potentials');
    const { parseFormula } = await import('@/lib/chemistry-engine/formula/parse');
    for (const h of HALF_CELLS) {
      const tot = (xs: HalfCell['oxidized']) => {
        const atoms: Record<string, number> = {};
        let q = 0;
        for (const x of xs) {
          const p = parseFormula(x.formula);
          if (!p.ok) throw new Error(x.formula);
          for (const [s, n] of Object.entries(p.value.counts)) atoms[s] = (atoms[s] ?? 0) + n * x.coef;
          q += p.value.charge * x.coef;
        }
        return { atoms, q };
      };
      const L = tot(h.oxidized);
      const R = tot(h.reduced);
      expect(L.atoms, h.id).toEqual(R.atoms);
      expect(L.q - h.electrons, h.id).toBe(R.q);
    }
  });

  it('Fe³⁺/Fe²⁺ on platinum is written with a comma (same phase)', () => {
    expect(ok(cellPotential('fe3', 'zn')).notation).toBe('Zn(s) | Zn²⁺(aq) || Fe³⁺(aq), Fe²⁺(aq) | Pt(s)');
  });

  it('CHECKS.cellPotential', async () => {
    const { CHECKS } = await import('@/lib/chemistry-engine/checks');
    expect(CHECKS.cellPotential!({ cathode: 'cu', anode: 'zn' })).toBeCloseTo(1.1, 9);
  });
});

describe('M.5 review: a cell that needs electricity is labelled as electrolytic', () => {
  it('galvanic: anode −, cathode +; needs electricity: anode +, cathode −, and the text says a supply pushes the electrons', () => {
    const g = ok(cellPotential('cu', 'zn'));
    expect([g.anodeSign, g.cathodeSign]).toEqual(['−', '+']);
    const e = ok(cellPotential('zn', 'cu'));
    expect([e.anodeSign, e.cathodeSign]).toEqual(['+', '−']);
    expect(e.electronFlowTh).toMatch(/จ่ายไฟฟ้าอย่างน้อย 1\.10 V/);
    expect(e.electronFlowTh).toMatch(/ขั้วบวกของแหล่งไฟฟ้า/);
  });
});

describe('M.5 review: same species on one side are merged', () => {
  it('Fe³⁺/Fe²⁺ with Fe²⁺/Fe gives 2Fe³⁺ + Fe → 3Fe²⁺', () => {
    expect(ok(cellPotential('fe3', 'fe')).reaction).toBe('2Fe³⁺ + Fe → 3Fe²⁺');
  });
});
