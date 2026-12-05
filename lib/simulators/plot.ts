/**
 * Pure helpers for the SVG charts in simulators (components/simulators/Plot.tsx).
 * No chart library (PLAN §1): scales, round tick values and path strings only.
 */

export type Scale = (v: number) => number;

export interface PlotSeries {
  id: string;
  label: string;
  points: [number, number][];
  /** false: name it only in the legend (for lines that end inside the plot, e.g. a tangent). */
  endLabel?: false;
}

/**
 * Series identity in a fixed order (never cycled): theme colours checked with the
 * dataviz palette validator in both themes (lightness, chroma, colour-blind
 * separation, 3:1 against the surface; 2026-12-02), each with its own dash so a
 * line never depends on colour alone (PLAN §5.2). Status colours are not used.
 */
export const SERIES_STYLES = [
  { color: 'var(--strand-quantities)', dash: '' },
  { color: 'var(--primary)', dash: '7 4' },
  { color: 'var(--strand-organic)', dash: '2 4' },
  { color: 'var(--strand-structure)', dash: '10 4 2 4' },
] as const;
export const MAX_SERIES = SERIES_STYLES.length;

/** Index of the value in sorted `xs` closest to `x` (the lower one on a tie); -1 when empty. */
export function nearestIndex(xs: readonly number[], x: number): number {
  if (!xs.length) return -1;
  let lo = 0;
  let hi = xs.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (xs[mid]! <= x) lo = mid;
    else hi = mid;
  }
  return Math.abs(xs[hi]! - x) < Math.abs(xs[lo]! - x) ? hi : lo;
}

/** Each series' nearest point to `x`: the crosshair tooltip lists every series. */
export function valuesAt(series: readonly PlotSeries[], x: number): { id: string; label: string; x: number; y: number }[] {
  return series.flatMap((s) => {
    const i = nearestIndex(
      s.points.map((p) => p[0]),
      x,
    );
    return i < 0 ? [] : [{ id: s.id, label: s.label, x: s.points[i]![0], y: s.points[i]![1] }];
  });
}

/** Round tick values (1, 2 or 5 × 10^n apart) inside [min, max], about `target` of them. */
export function niceTicks(min: number, max: number, target: number): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || !(target >= 1)) return [];
  if (min > max) [min, max] = [max, min];
  if (min === max) return [min];
  const raw = (max - min) / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  const first = Math.ceil(min / step - 1e-9);
  const last = Math.floor(max / step + 1e-9);
  const out: number[] = [];
  for (let k = first; k <= last; k++) out.push(Number((k * step).toFixed(decimals)));
  return out;
}

export function linearScale([d0, d1]: [number, number], [r0, r1]: [number, number]): Scale {
  if (d0 === d1) return () => (r0 + r1) / 2;
  const k = (r1 - r0) / (d1 - d0);
  return (v) => r0 + (v - d0) * k;
}

const round = (v: number) => Number(v.toFixed(2));

/** "M x y L x y …"; a non-finite point breaks the line (the next point starts a new segment). */
export function linePath(points: readonly [number, number][], x: Scale, y: Scale): string {
  const parts: string[] = [];
  let pen = false;
  for (const [a, b] of points) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      pen = false;
      continue;
    }
    parts.push(`${pen ? 'L' : 'M'}${round(x(a))} ${round(y(b))}`);
    pen = true;
  }
  return parts.join(' ');
}
