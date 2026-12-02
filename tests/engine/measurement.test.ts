import { describe, expect, it } from 'vitest';
import { INSTRUMENTS, SOURCES, instrument } from '@/lib/chemistry-engine/data/instruments';
import { bestInstrumentFor, checkReading, readInstrument } from '@/lib/chemistry-engine/measurement';

describe('instrument data', () => {
  it('cites Class A tolerances from dated sources', () => {
    expect(SOURCES.length).toBeGreaterThan(0);
    for (const s of SOURCES) expect(s.accessed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(instrument('buret-50').toleranceClassA).toBe(0.05);
    expect(instrument('pipet-25').toleranceClassA).toBe(0.03);
    expect(instrument('flask-250').toleranceClassA).toBe(0.12);
    expect(instrument('cylinder-10').toleranceClassA).toBe(0.09);
    expect(instrument('cylinder-100').toleranceClassA).toBe(0.4);
  });
  it('has unique ids', () => {
    expect(new Set(INSTRUMENTS.map((i) => i.id)).size).toBe(INSTRUMENTS.length);
  });
});

describe('readInstrument', () => {
  it('estimates one tenth of the smallest graduation', () => {
    expect(readInstrument(instrument('buret-50'), 23.4712)).toMatchObject({ reading: '23.47', estimatedPlace: 0.01, sigFigs: 4 });
    expect(readInstrument(instrument('cylinder-10'), 7.432)).toMatchObject({ reading: '7.43', sigFigs: 3 });
    expect(readInstrument(instrument('cylinder-100'), 73.44)).toMatchObject({ reading: '73.4', sigFigs: 3 });
  });
  it('keeps trailing zeros that were read', () => {
    expect(readInstrument(instrument('buret-50'), 20.0)).toMatchObject({ reading: '20.00', sigFigs: 4 });
  });
  it('reads a digital balance to its display resolution', () => {
    expect(readInstrument(instrument('balance-analytical'), 1.234567)).toMatchObject({ reading: '1.2346', sigFigs: 5 });
    expect(readInstrument(instrument('balance-toploading'), 12.3456)).toMatchObject({ reading: '12.35', sigFigs: 4 });
  });
  it('reports a single-mark instrument as its nominal volume and tolerance', () => {
    expect(readInstrument(instrument('pipet-25'), 25)).toMatchObject({ reading: '25.00', sigFigs: 4 });
  });
});

describe('checkReading', () => {
  const buret = instrument('buret-50');
  it('accepts the right number of decimals within ±2 in the estimated digit', () => {
    expect(checkReading(buret, 23.47, '23.48').ok).toBe(true);
    expect(checkReading(buret, 23.47, '23.45').ok).toBe(true);
  });
  it('rejects a reading with too few decimals and says why', () => {
    const r = checkReading(buret, 23.47, '23.5');
    expect(r.ok).toBe(false);
    expect(r.reasonTh).toMatch(/ทศนิยม/);
  });
  it('rejects a reading that is too far off', () => {
    expect(checkReading(buret, 23.47, '23.60').ok).toBe(false);
  });
  it('rejects text that is not a number', () => {
    expect(checkReading(buret, 23.47, 'abc').ok).toBe(false);
  });
});

describe('bestInstrumentFor', () => {
  it('picks the instrument with the smallest tolerance that can hold the volume', () => {
    expect(bestInstrumentFor(25, 'delivery').id).toBe('pipet-25');
    expect(bestInstrumentFor(250, 'contain').id).toBe('flask-250');
    expect(bestInstrumentFor(37.5, 'delivery').id).toBe('buret-50');
  });
});

describe('review M1 follow-ups', () => {
  it('accepts a correct reading written in scientific notation', () => {
    expect(checkReading(instrument('buret-50'), 23.47, '2.347 × 10^1').ok).toBe(true);
  });

  it('reads single-mark glassware to the place of the tolerance (±0.08 → 2 decimals)', () => {
    expect(readInstrument(instrument('flask-100'), 100).reading).toBe('100.00');
    expect(readInstrument(instrument('pipet-25'), 25).reading).toBe('25.00');
  });
});
