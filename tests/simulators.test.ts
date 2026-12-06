import { describe, expect, it } from 'vitest';
import { createLoop, type LoopState } from '@/lib/simulators/loop';
import { SIMULATORS, getSimulator, getSimulatorsByChapter } from '@/lib/simulators/registry';
import { LOADABLE_SIMULATOR_IDS } from '@/lib/simulators/loadable';
import { CHAPTER_IDS } from '@/lib/content/generated/chapter-ids';
import { readFileSync } from 'node:fs';
import { allChapters } from '@/lib/content/generated/index';

/** A fake requestAnimationFrame we advance by hand. */
function fakeFrames() {
  let queue: ((t: number) => void)[] = [];
  let now = 0;
  return {
    request: (cb: (t: number) => void) => {
      queue.push(cb);
      return queue.length;
    },
    cancel: () => {
      queue = [];
    },
    pending: () => queue.length,
    step(ms = 16) {
      now += ms;
      const q = queue;
      queue = [];
      q.forEach((cb) => cb(now));
    },
  };
}

function setup(initial: Partial<LoopState> = {}) {
  const frames = fakeFrames();
  const state: LoopState = { animate: true, reduced: false, hidden: false, visible: true, ...initial };
  const draws: { dt: number; time: number }[] = [];
  const loop = createLoop({ request: frames.request, cancel: frames.cancel, state: () => state, draw: (dt, time) => draws.push({ dt, time }) });
  return { frames, state, draws, loop };
}

describe('simulation loop', () => {
  it('animates every frame while visible', () => {
    const { frames, draws, loop } = setup();
    loop.start();
    for (let i = 0; i < 5; i++) frames.step();
    expect(draws).toHaveLength(5);
    expect(draws[4]!.time).toBeGreaterThan(0);
  });

  it('pauses when reduced motion or hidden', () => {
    // Reduced motion: one still frame, then nothing more is scheduled.
    const reduced = setup({ reduced: true });
    reduced.loop.start();
    reduced.frames.step();
    reduced.frames.step();
    expect(reduced.draws).toHaveLength(1);
    expect(reduced.draws[0]!.dt).toBe(0);
    expect(reduced.frames.pending()).toBe(0);

    // Hidden tab: the loop stops scheduling entirely, and resumes on wake().
    const hidden = setup();
    hidden.loop.start();
    hidden.frames.step();
    hidden.state.hidden = true;
    hidden.frames.step();
    hidden.frames.step();
    expect(hidden.draws).toHaveLength(1);
    expect(hidden.frames.pending()).toBe(0);
    hidden.state.hidden = false;
    hidden.loop.wake();
    hidden.frames.step();
    expect(hidden.draws).toHaveLength(2);
  });

  it('stops when scrolled out of view', () => {
    const { frames, state, draws, loop } = setup();
    loop.start();
    frames.step();
    state.visible = false;
    frames.step();
    expect(draws).toHaveLength(1);
    expect(frames.pending()).toBe(0);
  });

  it('draws one frame on redraw() when not animating (e.g. a slider moved)', () => {
    const { frames, draws, loop } = setup({ animate: false });
    loop.start();
    frames.step();
    loop.redraw();
    frames.step();
    expect(draws).toHaveLength(2);
    expect(frames.pending()).toBe(0);
  });

  it('clamps a huge frame gap so a backgrounded tab does not jump the simulation', () => {
    const { frames, draws, loop } = setup();
    loop.start();
    frames.step(16);
    frames.step(5000);
    expect(draws[1]!.dt).toBeLessThanOrEqual(0.05);
  });

  it('does nothing after dispose()', () => {
    const { frames, draws, loop } = setup();
    loop.start();
    loop.dispose();
    frames.step();
    loop.wake();
    frames.step();
    expect(draws).toHaveLength(0);
  });
});

describe('simulator registry', () => {
  it('has unique ids', () => {
    expect(new Set(SIMULATORS.map((s) => s.id)).size).toBe(SIMULATORS.length);
  });
  it('points every simulator at a chapter id that exists (or will exist as a file)', () => {
    for (const s of SIMULATORS) expect(CHAPTER_IDS, s.id).toContain(s.chapterId);
  });
  it('gives every simulator something to try and a loadable component', () => {
    for (const s of SIMULATORS) {
      expect(s.tryThis.length, s.id).toBeGreaterThan(0);
      expect(LOADABLE_SIMULATOR_IDS, s.id).toContain(s.id);
    }
    for (const id of LOADABLE_SIMULATOR_IDS) expect(getSimulator(id), id).toBeDefined();
  });
  it('looks simulators up by chapter', () => {
    for (const s of SIMULATORS) expect(getSimulatorsByChapter(s.chapterId)).toContain(s);
  });
});

describe('closing M2 (Task 30): all 29 simulators of PLAN §7.1', () => {
  const planIds = [...readFileSync('docs/PLAN.md', 'utf8').matchAll(/^\| \d+ \| `([a-z0-9-]+)`/gm)].map((m) => m[1]!);
  const loader = readFileSync('components/simulators/loader.tsx', 'utf8');

  it('PLAN lists 29 simulators, and each is in the registry, loadable and the loader', () => {
    expect(planIds).toHaveLength(29);
    for (const id of planIds) {
      expect(getSimulator(id), id).toBeDefined();
      expect(LOADABLE_SIMULATOR_IDS, id).toContain(id);
      expect(loader.includes(`'${id}': load(`) || loader.includes(`  ${id}: load(`), id).toBe(true);
    }
    expect(SIMULATORS).toHaveLength(29);
  });

  it('every chapter uses at least one simulator, and every simulator is used by its chapter', () => {
    expect(allChapters).toHaveLength(14);
    for (const c of allChapters) expect(c.simulators.length, c.id).toBeGreaterThan(0);
    for (const s of SIMULATORS) expect(allChapters.find((c) => c.id === s.chapterId)?.simulators, s.id).toContain(s.id);
  });
});
