import type { DataSource } from './data/source';

export const SOURCES: DataSource[] = [
  {
    title: 'SI prefixes',
    publisher: 'Bureau International des Poids et Mesures (BIPM)',
    url: 'https://www.bipm.org/en/measurement-units/si-prefixes',
    accessed: '2026-12-02',
    fields: ['SI_PREFIXES'],
  },
  {
    title: 'SI Units – Volume (the litre is a special name for the cubic decimetre; the millilitre for the cubic centimetre)',
    publisher: 'National Institute of Standards and Technology (NIST), Office of Weights and Measures',
    url: 'https://www.nist.gov/pml/owm/si-units-volume',
    accessed: '2026-12-02',
    fields: ['L = dm³', 'mL = cm³'],
  },
];

export const SI_PREFIXES: readonly { symbol: string; nameEn: string; power: number }[] = [
  { symbol: 'Q', nameEn: 'quetta', power: 30 },
  { symbol: 'R', nameEn: 'ronna', power: 27 },
  { symbol: 'Y', nameEn: 'yotta', power: 24 },
  { symbol: 'Z', nameEn: 'zetta', power: 21 },
  { symbol: 'E', nameEn: 'exa', power: 18 },
  { symbol: 'P', nameEn: 'peta', power: 15 },
  { symbol: 'T', nameEn: 'tera', power: 12 },
  { symbol: 'G', nameEn: 'giga', power: 9 },
  { symbol: 'M', nameEn: 'mega', power: 6 },
  { symbol: 'k', nameEn: 'kilo', power: 3 },
  { symbol: 'h', nameEn: 'hecto', power: 2 },
  { symbol: 'da', nameEn: 'deca', power: 1 },
  { symbol: 'd', nameEn: 'deci', power: -1 },
  { symbol: 'c', nameEn: 'centi', power: -2 },
  { symbol: 'm', nameEn: 'milli', power: -3 },
  { symbol: 'µ', nameEn: 'micro', power: -6 },
  { symbol: 'n', nameEn: 'nano', power: -9 },
  { symbol: 'p', nameEn: 'pico', power: -12 },
  { symbol: 'f', nameEn: 'femto', power: -15 },
  { symbol: 'a', nameEn: 'atto', power: -18 },
  { symbol: 'z', nameEn: 'zepto', power: -21 },
  { symbol: 'y', nameEn: 'yocto', power: -24 },
  { symbol: 'r', nameEn: 'ronto', power: -27 },
  { symbol: 'q', nameEn: 'quecto', power: -30 },
];

type Quantity = 'mass' | 'length' | 'volume';

/** Unit → (quantity, power of ten relative to g, m or L). Cubic lengths are converted to litres (1 dm³ = 1 L). */
function parseUnit(u: string): { q: Quantity; power: number } {
  const unit = u.trim().replace('μ', 'µ').replace(/^u(?=[gLm])/, 'µ').replace('³', '3');
  const cubic = /^(.*)m3$/.exec(unit);
  if (cubic) {
    const p = prefixPower(cubic[1]!);
    if (p === null) throw new Error(`ไม่รู้จักหน่วย "${u}"`);
    return { q: 'volume', power: 3 * p + 3 }; // m³ = 10³ L
  }
  for (const [base, q] of [['g', 'mass'], ['L', 'volume'], ['l', 'volume'], ['m', 'length']] as const) {
    if (unit.endsWith(base)) {
      const p = prefixPower(unit.slice(0, -base.length));
      if (p !== null) return { q, power: p };
    }
  }
  throw new Error(`ไม่รู้จักหน่วย "${u}"`);
}

function prefixPower(prefix: string): number | null {
  if (prefix === '') return 0;
  return SI_PREFIXES.find((p) => p.symbol === prefix)?.power ?? null;
}

/** Converts mass, length or volume between SI-prefixed units (exact powers of ten). */
export function convertUnit(value: number, from: string, to: string): number {
  const a = parseUnit(from);
  const b = parseUnit(to);
  if (a.q !== b.q) throw new Error(`แปลง "${from}" เป็น "${to}" ไม่ได้ เพราะเป็นปริมาณต่างชนิดกัน`);
  const shift = a.power - b.power;
  // Multiply or divide by an exact power of ten to limit float error.
  return shift >= 0 ? value * 10 ** shift : value / 10 ** -shift;
}
