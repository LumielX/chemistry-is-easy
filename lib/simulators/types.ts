import type { Strand } from '@/lib/theme/tokens';

/** One adjustable input of a simulator. */
export interface ParamSpec {
  key: string;
  label: string;
  unit?: string;
  min: number;
  max: number;
  step: number;
  default: number;
  decimals?: number;
  description?: string;
}

/** A named starting scenario. */
export interface Preset {
  id: string;
  label: string;
  description?: string;
  values: Record<string, number>;
}

/** A live numeric output. Always shown with its label and unit, never colour alone. */
export interface Readout {
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
  /** Short explanation, e.g. which rule produced the number. */
  hint?: string;
}

export interface SimulatorMeta {
  id: string;
  title: string;
  subtitle: string;
  /** Chapter id, e.g. "m4-01". */
  chapterId: string;
  strand: Strand;
  /** What to try first — shown on the simulator index. */
  tryThis: string[];
  tags: string[];
  /** Parts beyond the curriculum, shown with the "เสริม" label (DECISIONS D-007). */
  supplement?: string[];
}

/** Theme colours resolved from CSS variables for canvas drawing. */
export interface CanvasColors {
  bg: string;
  surface: string;
  surface2: string;
  text: string;
  muted: string;
  faint: string;
  border: string;
  borderStrong: string;
  accent: string;
  accentSoft: string;
  primary: string;
  secondary: string;
  ok: string;
  bad: string;
  warn: string;
  /** Distinct series colours for graphs: the strand palette. */
  series: string[];
}

export interface FrameEnv {
  ctx: CanvasRenderingContext2D;
  /** CSS pixels; the context is already scaled for the device pixel ratio. */
  width: number;
  height: number;
  dt: number;
  time: number;
  colors: CanvasColors;
}
