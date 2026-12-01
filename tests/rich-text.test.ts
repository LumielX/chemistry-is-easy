import { describe, expect, it } from 'vitest';
import { renderEquationHtml, toRich } from '@/lib/content/rich-text';
import type { ChemEquation } from '@/lib/chemistry-engine/equation/types';

const e1: ChemEquation = {
  kind: 'chemical',
  reactants: [{ formula: 'H2', coef: 2 }, { formula: 'O2' }],
  products: [{ formula: 'H2O', coef: 2 }],
  arrow: 'forward',
};

describe('toRich', () => {
  it('keeps plain text as one segment', () => {
    expect(toRich('สวัสดี')).toEqual([{ t: 'text', v: 'สวัสดี' }]);
  });

  it('renders $\ce{}$ with mhchem on the server', () => {
    const segs = toRich(String.raw`น้ำคือ $\ce{H2O}$`);
    expect(segs[0]).toEqual({ t: 'text', v: 'น้ำคือ ' });
    expect(segs[1]?.t).toBe('math');
    const html = (segs[1] as { html: string }).html;
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('katex-error');
    expect(html).not.toContain(String.raw`\ce`);
    expect(html).not.toContain('>ce<'); // the letters "ce" rendered as maths = mhchem missing
    expect(html).toContain('mathrm'); // mhchem sets element symbols upright
  });

  it('renders {{eq:id}} from the chapter equations', () => {
    const segs = toRich('ดู {{eq:e1}}', { equations: new Map([['e1', e1]]) });
    expect(segs[1]?.t).toBe('chem');
    expect((segs[1] as { html: string }).html).toContain('class="katex"');
  });

  it('throws on an unknown {{eq:id}} instead of rendering nothing', () => {
    expect(() => toRich('ดู {{eq:missing}}', { equations: new Map() })).toThrow(/missing/);
  });

  it('handles bold, italic, code and links', () => {
    expect(toRich('**ก** *ข* `ค` [ง](/lessons)')).toEqual([
      { t: 'b', v: 'ก' },
      { t: 'text', v: ' ' },
      { t: 'i', v: 'ข' },
      { t: 'text', v: ' ' },
      { t: 'code', v: 'ค' },
      { t: 'text', v: ' ' },
      { t: 'link', v: 'ง', href: '/lessons' },
    ]);
  });
});

describe('renderEquationHtml', () => {
  it('renders a structured equation as display math with an arrow', () => {
    const html = renderEquationHtml(e1);
    expect(html).toContain('katex-display');
    expect(html).not.toContain('katex-error');
  });
});
