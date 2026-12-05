/**
 * Pure helpers for the collision-model simulator (PLAN §7.1 #17). The model
 * itself is lib/chemistry-engine/collision.ts. Every preset changes exactly
 * one setting from the starting one, so a learner compares one factor at a
 * time. No energy-distribution graph (D-007).
 */
import { CATALYST_EA_FACTOR, createReactor, effectiveEa, stepReactor, type Reactor, type Surface } from '@/lib/chemistry-engine/collision';

export const COLLISION_LABEL = 'สารสมมุติ A + B → C';
/** The comparison table records how much C forms in this many seconds of model time. */
export const MEASURE_SECONDS = 30;
/** The run stops here (the picture has nothing new to show by then). */
export const MAX_SECONDS = 60;
export const SAMPLE_EVERY = 0.5;
export const B_COUNT = 64;
export const ENERGY_UNIT = 'หน่วยสมมุติ';

export interface CollisionSettings {
  a: number;
  temperature: number;
  activationEnergy: number;
  orientationWindow: number;
  catalyst: boolean;
  surface: Surface;
}

export const START: CollisionSettings = { a: 60, temperature: 300, activationEnergy: 1.5, orientationWindow: 180, catalyst: false, surface: 'lump' };

export const COLLISION_PRESETS: readonly { id: string; label: string; description: string; change: Partial<CollisionSettings> }[] = [
  { id: 'start', label: 'เริ่มต้น', description: 'ค่าตั้งต้นสำหรับเทียบ', change: {} },
  { id: 'hot', label: 'อุณหภูมิสูงขึ้น', description: '450 K แทน 300 K', change: { temperature: 450 } },
  { id: 'concentrated', label: 'A เข้มข้นขึ้น', description: 'A 120 อนุภาค แทน 60', change: { a: 120 } },
  { id: 'pieces', label: 'B เป็นชิ้นเล็ก', description: 'B จำนวนเท่าเดิม แบ่งเป็น 4 ชิ้น', change: { surface: 'pieces' } },
  { id: 'catalyst', label: 'ใส่ตัวเร่ง', description: 'Ea ลดลงครึ่งหนึ่ง', change: { catalyst: true } },
  { id: 'any-side', label: 'ชนด้านไหนก็ได้', description: 'ไม่ต้องหันด้านที่ทำปฏิกิริยา', change: { orientationWindow: 360 } },
];

export const presetSettings = (id: string): CollisionSettings => ({ ...START, ...(COLLISION_PRESETS.find((p) => p.id === id)?.change ?? {}) });

export const SURFACE_TH: Record<Surface, string> = { lump: 'ก้อนเดียว', pieces: '4 ชิ้นเล็ก' };

export function makeReactor(s: CollisionSettings, seed: number): Reactor {
  return createReactor({ ...s, b: B_COUNT, seed });
}

export interface RunState {
  reactor: Reactor;
  collisions: number;
  reactions: number;
  /** [t, number of A] and [t, number of C], one point every SAMPLE_EVERY seconds. */
  aHistory: [number, number][];
  cHistory: [number, number][];
  /** C formed in the first MEASURE_SECONDS, once that time has passed. */
  cAtMeasure: number | null;
  nextSample: number;
}

export function newRun(s: CollisionSettings, seed: number): RunState {
  const reactor = makeReactor(s, seed);
  return { reactor, collisions: 0, reactions: 0, aHistory: [[0, reactor.a.length]], cHistory: [[0, 0]], cAtMeasure: null, nextSample: SAMPLE_EVERY };
}

/** Advances a run by dt seconds in steps of at most 1/60 s; stops at MAX_SECONDS. Returns the reactions in this call. */
export function advance(run: RunState, dt: number): number {
  let made = 0;
  let left = Math.min(dt, MAX_SECONDS - run.reactor.time);
  while (left > 1e-9) {
    const h = Math.min(1 / 60, left);
    const s = stepReactor(run.reactor, h);
    run.collisions += s.collisions;
    run.reactions += s.reactions;
    made += s.reactions;
    left -= h;
    const t = run.reactor.time;
    if (run.cAtMeasure === null && t >= MEASURE_SECONDS - 1e-9) run.cAtMeasure = run.reactions;
    if (t >= run.nextSample - 1e-9) {
      run.aHistory.push([t, run.reactor.a.length]);
      run.cHistory.push([t, run.reactor.c.length]);
      run.nextSample += SAMPLE_EVERY;
    }
  }
  return made;
}

export const finished = (run: RunState): boolean => run.reactor.time >= MAX_SECONDS - 1e-9 || run.reactor.a.length === 0;

export interface RunStats {
  time: number;
  aLeft: number;
  cFormed: number;
  collisions: number;
  /** Percent of A–B collisions that made C (null before the first collision). */
  effectivePct: number | null;
  /** Mean rate of forming C since the start, particles per second (null at t = 0). */
  meanRate: number | null;
}

export function runStats(run: RunState): RunStats {
  const time = run.reactor.time;
  return {
    time,
    aLeft: run.reactor.a.length,
    cFormed: run.reactions,
    collisions: run.collisions,
    effectivePct: run.collisions > 0 ? (100 * run.reactions) / run.collisions : null,
    meanRate: time > 0 ? run.reactions / time : null,
  };
}

const num = (x: number, d = 1) => x.toFixed(d);

export function settingsText(s: CollisionSettings): string {
  const ea = effectiveEa(s);
  return (
    `A ${s.a} อนุภาค · อุณหภูมิ ${s.temperature} K · B ${SURFACE_TH[s.surface]} · ` +
    `ด้านที่ทำปฏิกิริยา ${s.orientationWindow}° · Ea ${num(ea)} ${ENERGY_UNIT}` +
    (s.catalyst ? ` (มีตัวเร่ง ลดจาก ${num(s.activationEnergy)})` : '')
  );
}

/** What the screen reader hears: the settings, not the running counters. */
export function collisionSummary(s: CollisionSettings): string {
  return `แบบจำลอง ${COLLISION_LABEL} · ${settingsText(s)} · เกิด C เมื่อ A หันด้านที่ทำปฏิกิริยาเข้าชน B และพลังงานชนอย่างน้อยเท่ากับ Ea`;
}

/** The catalyst factor in words, for the notes under the picture. */
export const CATALYST_NOTE = `ในแบบจำลองนี้ ตัวเร่งลด Ea เหลือ ${CATALYST_EA_FACTOR * 100}% ของค่าเดิม (ค่าที่เลือกเองเพื่อให้เห็นผลชัด ไม่ใช่ค่าของสารจริง)`;
