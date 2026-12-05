/**
 * Buffer pairs for the buffer simulator: the weak partner's K comes from the
 * sourced Ka/Kb table (data/acid-constants.ts); amounts are the tool's own
 * round numbers per 1 dm³.
 */
import { WEAK_ELECTROLYTES } from '@/lib/chemistry-engine/data/acid-constants';
import type { BufferPair } from './acid-base';

const make = (id: string, labelTh: string, weakId: string): BufferPair | null => {
  const w = WEAK_ELECTROLYTES.find((x) => x.id === weakId);
  return w ? { id, labelTh, weak: { kind: w.kind, K: w.K }, cWeak: 0.1, cSalt: 0.1 } : null;
};

export const BUFFER_PAIRS: readonly BufferPair[] = [
  make('acetate', 'CH₃COOH 0.1 mol + CH₃COONa 0.1 mol', 'acetic'),
  make('ammonium', 'NH₃ 0.1 mol + NH₄Cl 0.1 mol', 'ammonia'),
].filter((p): p is BufferPair => p !== null);
