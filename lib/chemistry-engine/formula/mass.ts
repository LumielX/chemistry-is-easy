import { ELEMENT_BY_SYMBOL } from '../data/elements';

/** Molar mass in g/mol from element counts. Throws if an element has no standard atomic weight. */
export function molarMass(counts: Record<string, number>): number {
  let total = 0;
  for (const [symbol, n] of Object.entries(counts)) {
    const el = ELEMENT_BY_SYMBOL.get(symbol);
    if (!el) throw new Error(`Unknown element ${symbol}`);
    if (el.atomicWeight === null) throw new Error(`${symbol} has no standard atomic weight`);
    total += el.atomicWeight * n;
  }
  return total;
}
