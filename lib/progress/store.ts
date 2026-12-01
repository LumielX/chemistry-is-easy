'use client';

import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { CHAPTER_IDS } from '@/lib/content/generated/chapter-ids';

/**
 * Learner progress, kept in localStorage only (no account, no backend — PLAN §3.7).
 * Versioned so stored data can be migrated when chapters or quizzes change, and
 * sanitized on every load so hand-edited or corrupt data can never crash a page.
 */

export type Stage = 'learn' | 'explore' | 'experiment' | 'practice' | 'quiz' | 'review';

export const STAGES: { id: Stage; label: string }[] = [
  { id: 'learn', label: 'เรียน' },
  { id: 'explore', label: 'สำรวจ' },
  { id: 'experiment', label: 'ทดลอง' },
  { id: 'practice', label: 'ฝึก' },
  { id: 'quiz', label: 'ทดสอบ' },
  { id: 'review', label: 'ทบทวน' },
];
const STAGE_IDS = new Set<string>(STAGES.map((s) => s.id));

export interface ChapterProgress {
  stages: Stage[];
  bestScore?: number;
  lastScore?: number;
  attempts: number;
  lastVisited?: string;
  weakTopics?: string[];
}

export interface ProgressData {
  chapters: Record<string, ChapterProgress>;
  recent: string[];
}

interface ProgressState extends ProgressData {
  markStage: (chapterId: string, stage: Stage, done?: boolean) => void;
  recordQuiz: (chapterId: string, percent: number, weakTopics: string[]) => void;
  visit: (chapterId: string) => void;
  resetChapter: (chapterId: string) => void;
  resetAll: () => void;
}

export const PROGRESS_VERSION = 1;
export const PROGRESS_KEY = 'cie:progress';
const RECENT_MAX = 8;

const empty = (): ProgressData => ({ chapters: {}, recent: [] });
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const pct = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : undefined);

/** Keeps only well-formed data for chapters that exist. Never throws. */
export function sanitizeProgress(raw: unknown, knownIds: ReadonlySet<string>): ProgressData {
  if (!isObj(raw)) return empty();
  const chapters: Record<string, ChapterProgress> = {};
  if (isObj(raw.chapters)) {
    for (const [id, c] of Object.entries(raw.chapters)) {
      if (!knownIds.has(id) || !isObj(c)) continue;
      const out: ChapterProgress = {
        stages: Array.isArray(c.stages) ? [...new Set(c.stages.filter((s): s is Stage => typeof s === 'string' && STAGE_IDS.has(s)))] : [],
        attempts: typeof c.attempts === 'number' && c.attempts > 0 ? Math.floor(c.attempts) : 0,
      };
      const best = pct(c.bestScore);
      const last = pct(c.lastScore);
      if (best !== undefined) out.bestScore = best;
      if (last !== undefined) out.lastScore = last;
      if (typeof c.lastVisited === 'string') out.lastVisited = c.lastVisited;
      if (Array.isArray(c.weakTopics)) out.weakTopics = c.weakTopics.filter((t): t is string => typeof t === 'string');
      chapters[id] = out;
    }
  }
  const recent = Array.isArray(raw.recent)
    ? raw.recent.filter((id): id is string => typeof id === 'string' && knownIds.has(id)).slice(0, RECENT_MAX)
    : [];
  return { chapters, recent };
}

/**
 * Upgrades data saved by an older version. Data from a NEWER version (a user who
 * went back to an old deploy) is discarded rather than misread.
 */
export function migrateProgress(persisted: unknown, fromVersion: number, knownIds: ReadonlySet<string>): ProgressData {
  if (fromVersion > PROGRESS_VERSION) return empty();
  // v1 is the first version; future migrations transform `persisted` here, step by step.
  return sanitizeProgress(persisted, knownIds);
}

const KNOWN = new Set(CHAPTER_IDS);

/** localStorage wrapper that swallows quota/private-mode/parse errors. */
const safeStorage: PersistStorage<ProgressData> = {
  getItem(name) {
    try {
      const raw = globalThis.localStorage?.getItem(name);
      return raw ? (JSON.parse(raw) as StorageValue<ProgressData>) : null;
    } catch {
      return null;
    }
  },
  setItem(name, value) {
    try {
      globalThis.localStorage?.setItem(name, JSON.stringify(value));
    } catch {
      /* storage full or disabled — progress lives in memory for this visit */
    }
  },
  removeItem(name) {
    try {
      globalThis.localStorage?.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};

const chapterOf = (s: ProgressData, id: string): ChapterProgress => s.chapters[id] ?? { stages: [], attempts: 0 };

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      ...empty(),
      markStage: (id, stage, done = true) =>
        set((s) => {
          const c = chapterOf(s, id);
          const stages = done ? [...new Set([...c.stages, stage])] : c.stages.filter((x) => x !== stage);
          return { chapters: { ...s.chapters, [id]: { ...c, stages } } };
        }),
      recordQuiz: (id, percent, weakTopics) =>
        set((s) => {
          const c = chapterOf(s, id);
          return {
            chapters: {
              ...s.chapters,
              [id]: {
                ...c,
                lastScore: percent,
                bestScore: Math.max(c.bestScore ?? 0, percent),
                attempts: c.attempts + 1,
                weakTopics,
                stages: [...new Set<Stage>([...c.stages, 'quiz'])],
              },
            },
          };
        }),
      visit: (id) =>
        set((s) => ({
          chapters: { ...s.chapters, [id]: { ...chapterOf(s, id), lastVisited: new Date().toISOString() } },
          recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, RECENT_MAX),
        })),
      resetChapter: (id) =>
        set((s) => {
          const chapters = { ...s.chapters };
          delete chapters[id];
          return { chapters, recent: s.recent.filter((x) => x !== id) };
        }),
      resetAll: () => set(empty()),
    }),
    {
      name: PROGRESS_KEY,
      version: PROGRESS_VERSION,
      storage: safeStorage,
      partialize: (s) => ({ chapters: s.chapters, recent: s.recent }),
      migrate: (persisted, version) => migrateProgress(persisted, version, KNOWN) as ProgressState,
      // Runs on every load, also when the version matches: hand-edited data is cleaned too.
      merge: (persisted, current) => ({ ...current, ...sanitizeProgress(persisted, KNOWN) }),
    },
  ),
);

/** One shared empty array so selectors return a stable identity (avoids render loops). */
const NO_STAGES: Stage[] = [];
export const selectStages =
  (chapterId: string) =>
  (s: ProgressData): Stage[] =>
    s.chapters[chapterId]?.stages ?? NO_STAGES;

export function stageCompletion(p: ChapterProgress | undefined): number {
  return p ? Math.round((p.stages.length / STAGES.length) * 100) : 0;
}

export function courseCompletion(chapters: Record<string, ChapterProgress>, total: number): number {
  if (total === 0) return 0;
  const sum = Object.values(chapters).reduce((n, c) => n + c.stages.length / STAGES.length, 0);
  return Math.round((sum / total) * 100);
}
