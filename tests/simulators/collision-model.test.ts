import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  COLLISION_LABEL,
  COLLISION_PRESETS,
  MAX_SECONDS,
  MEASURE_SECONDS,
  START,
  advance,
  collisionSummary,
  finished,
  newRun,
  presetSettings,
  runStats,
} from '@/lib/simulators/collision-model';
import { getSimulator } from '@/lib/simulators/registry';

describe('collision-model simulator', () => {
  it('is labelled as a hypothetical reaction A + B → C (D-008)', () => {
    expect(COLLISION_LABEL).toBe('สารสมมุติ A + B → C');
    expect(collisionSummary(START)).toContain(COLLISION_LABEL);
    const meta = getSimulator('collision-model')!;
    expect(`${meta.title} ${meta.subtitle}`).toMatch(/สารสมมุติ/);
  });

  it('has no energy-distribution graph (D-007): the component plots only particle counts', () => {
    const src = readFileSync('components/simulators/labs/CollisionModel.tsx', 'utf8');
    expect(src).not.toMatch(/การกระจาย|Maxwell|แมกซ์เวลล์|โบลทซ์มันน์/);
  });

  it('every preset changes exactly one setting from the starting one', () => {
    for (const p of COLLISION_PRESETS.filter((x) => x.id !== 'start')) {
      const s = presetSettings(p.id);
      const changed = (Object.keys(START) as (keyof typeof START)[]).filter((k) => s[k] !== START[k]);
      expect(changed, p.id).toHaveLength(1);
    }
  });

  it('records the C formed in the first 30 s, samples the counts every 0.5 s, and stops at 60 s', () => {
    expect(MEASURE_SECONDS).toBe(30);
    const run = newRun(START, 3);
    advance(run, 20);
    expect(run.cAtMeasure).toBeNull();
    advance(run, 11);
    expect(run.cAtMeasure).not.toBeNull();
    expect(run.cAtMeasure!).toBeLessThanOrEqual(run.reactions);
    expect(run.aHistory.length).toBe(Math.floor(31 / 0.5 + 1e-9) + 1);
    advance(run, 200);
    expect(run.reactor.time).toBeLessThanOrEqual(MAX_SECONDS + 1e-9);
    expect(finished(run)).toBe(true);
    expect(MEASURE_SECONDS).toBeLessThan(MAX_SECONDS);
  });

  it('M.5 review: on seeds 1–12 every preset makes more C in the window than the starting one', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const c = (id: string) => {
        const r = newRun(presetSettings(id), seed);
        advance(r, MEASURE_SECONDS);
        return r.cAtMeasure!;
      };
      const base = c('start');
      for (const p of COLLISION_PRESETS.filter((x) => x.id !== 'start')) expect(c(p.id), `seed ${seed} ${p.id}`).toBeGreaterThan(base);
    }
  }, 30_000);

  it('stats: A left + C formed = A at the start; rate = C ÷ time', () => {
    const run = newRun(START, 5);
    expect(runStats(run).meanRate).toBeNull();
    advance(run, 10);
    const s = runStats(run);
    expect(s.aLeft + s.cFormed).toBe(START.a);
    expect(s.meanRate!).toBeCloseTo(s.cFormed / s.time, 12);
    if (s.collisions > 0) expect(s.effectivePct!).toBeCloseTo((100 * s.cFormed) / s.collisions, 12);
  });

  it('summary names the reduced Ea when a catalyst is used', () => {
    expect(collisionSummary(presetSettings('catalyst'))).toMatch(/มีตัวเร่ง/);
    expect(collisionSummary(START)).not.toMatch(/มีตัวเร่ง/);
  });
});
