import type { SimulatorMeta } from './types';

/**
 * Every simulator on the site (PLAN §7.1). Metadata only — the components are
 * code-split in components/simulators/loader.tsx and load on the page that uses them.
 */
export const SIMULATORS: SimulatorMeta[] = [];

export const getAllSimulators = (): SimulatorMeta[] => SIMULATORS;
export const getSimulator = (id: string): SimulatorMeta | undefined => SIMULATORS.find((s) => s.id === id);
export const getSimulatorsByChapter = (chapterId: string): SimulatorMeta[] => SIMULATORS.filter((s) => s.chapterId === chapterId);
