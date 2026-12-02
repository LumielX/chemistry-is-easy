import { useId } from 'react';

/**
 * Close-up of a graduated scale with liquid and a concave meniscus, drawn as SVG
 * (crisp at any size, no animation needed). Shows a window of the scale around
 * the liquid level, like holding a magnifier at eye level.
 *
 * Geometry only: what counts as the "reading" is decided by
 * lib/chemistry-engine/measurement.ts, not here.
 */
export interface GlasswareScaleProps {
  /** True liquid level (bottom of the meniscus), in the instrument's unit. */
  level: number;
  /** Smallest graduation, e.g. 0.1 for a buret. */
  division: number;
  /** Every n-th division is a long, labelled tick. */
  labelEvery: number;
  /** Buret numbers increase downward; cylinders and pipets increase upward. */
  increasesDownward: boolean;
  /** How many divisions fit in the window. */
  windowDivisions?: number;
  unit: string;
  label: string;
}

export function GlasswareScale({ level, division, labelEvery, increasesDownward, windowDivisions = 12, unit, label }: GlasswareScaleProps) {
  // url(#…) resolves to the first matching id in the document, so each scale needs its own.
  const clipId = `${useId()}-tube`;
  const W = 270;
  const H = 320;
  const tubeX = 70;
  const tubeW = 110;
  const pxPerDiv = H / windowDivisions;
  // Value shown at the vertical centre of the window.
  const centre = Math.round(level / division) * division;
  const yOf = (v: number) => H / 2 + ((increasesDownward ? v - centre : centre - v) / division) * pxPerDiv;
  const levelY = yOf(level);

  const first = Math.floor(centre / division - windowDivisions / 2) - 1;
  const ticks: { v: number; y: number; major: boolean }[] = [];
  for (let i = first; i <= first + windowDivisions + 2; i++) {
    const v = i * division;
    if (v < -1e-9) continue;
    ticks.push({ v, y: yOf(v), major: Math.round(i) % labelEvery === 0 });
  }
  const dp = Math.max(0, -Math.floor(Math.log10(division * labelEvery) + 1e-9));
  // Liquid fills toward the bottom of the instrument (larger y) for a cylinder, toward the top for a buret's column below the level.
  const liquidTop = levelY - 7;
  const meniscus = `M${tubeX} ${liquidTop} Q ${tubeX + tubeW / 2} ${levelY + 6} ${tubeX + tubeW} ${liquidTop}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[280px]">
      <defs>
        <clipPath id={clipId}>
          <rect x={tubeX} y={0} width={tubeW} height={H} />
        </clipPath>
      </defs>
      <rect x={tubeX} y={0} width={tubeW} height={H} fill="var(--surface)" stroke="var(--border-strong)" strokeWidth={2} />
      <g clipPath={`url(#${clipId})`}>
        <path d={`${meniscus} L ${tubeX + tubeW} ${H} L ${tubeX} ${H} Z`} fill="color-mix(in oklab, var(--secondary) 28%, var(--surface))" />
        <path d={meniscus} fill="none" stroke="var(--secondary)" strokeWidth={2} />
      </g>
      {ticks.map((t) => (
        <g key={t.v.toFixed(6)}>
          <line x1={tubeX} x2={tubeX + (t.major ? 46 : 24)} y1={t.y} y2={t.y} stroke="var(--text)" strokeWidth={t.major ? 1.6 : 1} />
          {t.major ? (
            <text x={tubeX - 8} y={t.y + 4} textAnchor="end" fontSize={13} fill="var(--text)" className="cie-num">
              {t.v.toFixed(dp)}
            </text>
          ) : null}
        </g>
      ))}
      {/* Eye level: read the bottom of the meniscus. */}
      <line x1={tubeX - 4} x2={W - 6} y1={levelY} y2={levelY} stroke="var(--primary)" strokeWidth={1.2} strokeDasharray="5 4" />
      <text x={tubeX + tubeW + 6} y={levelY - 5} fontSize={11} fill="var(--primary)">
        ระดับสายตา
      </text>
      <text x={tubeX + tubeW / 2} y={H - 8} textAnchor="middle" fontSize={12} fill="var(--text-muted)">
        {unit}
      </text>
    </svg>
  );
}
