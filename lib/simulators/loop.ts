/**
 * The animation loop every simulator canvas runs on, kept free of React and the
 * DOM so its pause rules can be unit-tested (tests/simulators.test.ts):
 *  - reduced motion (OS or settings) → draw one still frame, schedule nothing
 *  - tab hidden or canvas scrolled away → stop scheduling entirely; `wake()` resumes
 *  - `animate: false` simulators only redraw when asked (`redraw()`)
 */

export interface LoopState {
  /** The simulation has something moving (particles, a running clock). */
  animate: boolean;
  reduced: boolean;
  hidden: boolean;
  visible: boolean;
}

export interface LoopOptions {
  request: (cb: (now: number) => void) => number;
  cancel: (handle: number) => void;
  state: () => LoopState;
  /** dt in seconds (0 for a still frame), time = simulated seconds so far. */
  draw: (dt: number, time: number) => void;
}

/** A frame gap longer than this (a backgrounded tab) is clamped. */
const MAX_DT = 0.05;

export function createLoop({ request, cancel, state, draw }: LoopOptions) {
  let handle: number | null = null;
  let last = 0;
  let time = 0;
  let disposed = false;

  const tick = (now: number) => {
    handle = null;
    if (disposed) return;
    const s = state();
    if (s.hidden || !s.visible) {
      last = 0; // resume without a jump
      return;
    }
    const moving = s.animate && !s.reduced;
    const dt = moving && last ? Math.min((now - last) / 1000, MAX_DT) : 0;
    last = moving ? now : 0;
    time += dt;
    draw(dt, time);
    if (moving) handle = request(tick);
  };

  const schedule = () => {
    if (!disposed && handle === null) handle = request(tick);
  };

  return {
    start: schedule,
    /** Visibility, motion preference or theme changed: draw again (and keep going if animating). */
    wake: schedule,
    /** Inputs changed: make sure the next frame reflects them. */
    redraw: schedule,
    resetClock() {
      time = 0;
      last = 0;
    },
    dispose() {
      disposed = true;
      if (handle !== null) cancel(handle);
      handle = null;
    },
  };
}

export type Loop = ReturnType<typeof createLoop>;
