'use client';

import { useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MAX_SERIES, SERIES_STYLES, linePath, linearScale, nearestIndex, niceTicks, valuesAt, type PlotSeries } from '@/lib/simulators/plot';

/**
 * Line chart for simulators (PLAN §5.2, dataviz skill): SVG only, theme colours,
 * a dash per series, labels at line ends plus a legend for 2+ series, a
 * crosshair readout that works with a pointer and with arrow keys, and a table
 * view so no value is reachable only by hovering.
 */
export interface PlotProps {
  /** Short name of the chart (SVG <title>). */
  title: string;
  /** The trend in words for screen readers (SVG <desc>), e.g. "จำนวนนิวเคลียสลดลงครึ่งหนึ่งทุก 5730 ปี". */
  desc: string;
  xLabel: string;
  yLabel: string;
  xDomain: [number, number];
  yDomain: [number, number];
  series: PlotSeries[];
  /** Vertical reference lines, e.g. each half-life. */
  markers?: { x: number; label: string }[];
  /** Fixed tick positions (e.g. one per element); default: round values from the domain. */
  xTicks?: number[];
  formatX?: (v: number) => string;
  formatY?: (v: number) => string;
}

const W = 640;
const H = 360;
const M = { left: 64, right: 104, top: 16, bottom: 52 };
const PW = W - M.left - M.right;
const PH = H - M.top - M.bottom;
const defaultFormat = (v: number) => Number(v.toPrecision(4)).toLocaleString('en-US');
const TABLE_ROWS = 12;
/** A NaN y marks a gap (no data): the line breaks there and readouts say so in words. */
const NO_DATA = 'ไม่มีข้อมูล';

export function Plot({ title, desc, xLabel, yLabel, xDomain, yDomain, series, markers = [], xTicks: fixedXTicks, formatX = defaultFormat, formatY = defaultFormat }: PlotProps) {
  if (series.length > MAX_SERIES) throw new Error(`Plot: at most ${MAX_SERIES} series (got ${series.length}); split into separate charts`);
  const id = useId();
  const [index, setIndex] = useState<number | null>(null);

  const x = linearScale(xDomain, [M.left, M.left + PW]);
  const y = linearScale(yDomain, [M.top + PH, M.top]);
  const xTicks = fixedXTicks ?? niceTicks(xDomain[0], xDomain[1], 6);
  const yTicks = niceTicks(yDomain[0], yDomain[1], 5);
  /** The crosshair steps through the first series' x values (all series are read at that x). */
  const xs = useMemo(() => series[0]?.points.map((p) => p[0]) ?? [], [series]);
  const at = index === null || !xs.length ? null : valuesAt(series, xs[Math.min(index, xs.length - 1)]!);

  // End labels only when they don't crowd each other; otherwise the legend carries identity.
  const lastFinite = (s: PlotSeries) => [...s.points].reverse().find((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  const ends = series.filter((s) => s.endLabel !== false).map(lastFinite).map((p) => (p ? y(p[1]) : Number.NaN));
  const crowded = ends.some((a, i) => ends.some((b, j) => i !== j && Math.abs(a - b) < 14));

  const fy = (v: number) => (Number.isFinite(v) ? formatY(v) : NO_DATA);
  const readout = at ? `${xLabel} ${formatX(at[0]!.x)}: ${at.map((v) => `${v.label} ${fy(v.y)}`).join(', ')}` : 'ยังไม่ได้เลือกจุด';

  const onPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const dataX = xDomain[0] + ((e.clientX - r.left) / r.width) * (xDomain[1] - xDomain[0]);
    setIndex(nearestIndex(xs, dataX));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = xs.length - 1;
    const step = Math.max(1, Math.round(xs.length / 20));
    const cur = index ?? 0;
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowUp' ? Math.min(last, cur + 1)
      : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? Math.max(0, cur - 1)
      : e.key === 'PageUp' ? Math.min(last, cur + step)
      : e.key === 'PageDown' ? Math.max(0, cur - step)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null;
    if (e.key === 'Escape') setIndex(null);
    if (next === null) return;
    e.preventDefault();
    setIndex(next);
  };

  const rows = (() => {
    if (!xs.length) return [];
    const n = Math.min(TABLE_ROWS, xs.length);
    return Array.from({ length: n }, (_, k) => xs[Math.round((k * (xs.length - 1)) / Math.max(1, n - 1))]!);
  })();
  const crossX = at ? x(at[0]!.x) : null;

  return (
    <figure className="grid gap-2">
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t ${id}-d`} className="block h-auto w-full">
          <title id={`${id}-t`}>{title}</title>
          <desc id={`${id}-d`}>{desc}</desc>
          {yTicks.map((t) => (
            <g key={`y${t}`}>
              <line x1={M.left} x2={M.left + PW} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
              <text x={M.left - 8} y={y(t) + 4} textAnchor="end" fontSize={12} fill="var(--text-muted)" className="cie-num">
                {formatY(t)}
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <text key={`x${t}`} x={x(t)} y={M.top + PH + 18} textAnchor="middle" fontSize={12} fill="var(--text-muted)" className="cie-num">
              {formatX(t)}
            </text>
          ))}
          <line x1={M.left} x2={M.left + PW} y1={M.top + PH} y2={M.top + PH} stroke="var(--border-strong)" strokeWidth={1} />
          <line x1={M.left} x2={M.left} y1={M.top} y2={M.top + PH} stroke="var(--border-strong)" strokeWidth={1} />
          <text x={M.left + PW / 2} y={H - 8} textAnchor="middle" fontSize={13} fill="var(--text)">{xLabel}</text>
          <text transform={`translate(16 ${M.top + PH / 2}) rotate(-90)`} textAnchor="middle" fontSize={13} fill="var(--text)">{yLabel}</text>

          {markers.map((m) => (
            <g key={`m${m.x}`}>
              <line x1={x(m.x)} x2={x(m.x)} y1={M.top} y2={M.top + PH} stroke="var(--border-strong)" strokeWidth={1} />
              <text x={x(m.x) + 4} y={M.top + 12} fontSize={11} fill="var(--text-muted)">{m.label}</text>
            </g>
          ))}

          {series.map((s, i) => {
            const style = SERIES_STYLES[i]!;
            const end = lastFinite(s);
            return (
              <g key={s.id}>
                <path d={linePath(s.points, x, y)} fill="none" stroke={style.color} strokeWidth={2} strokeDasharray={style.dash || undefined} strokeLinecap="round" strokeLinejoin="round" />
                {/* A point with no finite neighbour draws no line segment, so show it as a dot. */}
                {s.points.map((p, j) => {
                  const ok = (q?: [number, number]) => q !== undefined && Number.isFinite(q[1]);
                  return ok(p) && !ok(s.points[j - 1]) && !ok(s.points[j + 1]) ? <circle key={j} cx={x(p[0])} cy={y(p[1])} r={4} fill={style.color} /> : null;
                })}
                {end && !crowded && s.endLabel !== false ? (
                  <text x={x(end[0]) + 8} y={y(end[1]) + 4} fontSize={12} fill="var(--text)">{s.label}</text>
                ) : null}
              </g>
            );
          })}

          {at && crossX !== null ? (
            <g>
              <line x1={crossX} x2={crossX} y1={M.top} y2={M.top + PH} stroke="var(--text-muted)" strokeWidth={1} />
              {at.map((v, i) =>
                Number.isFinite(v.y) ? <circle key={v.id} cx={x(v.x)} cy={y(v.y)} r={4} fill={SERIES_STYLES[i]!.color} stroke="var(--surface)" strokeWidth={2} /> : null,
              )}
            </g>
          ) : null}
        </svg>

        {/* Hit area over the plot: pointer and keyboard move the same crosshair. */}
        <div
          role="slider"
          tabIndex={0}
          aria-label={`อ่านค่าบนกราฟ${title} ใช้ปุ่มลูกศรเลื่อน`}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, xs.length - 1)}
          aria-valuenow={index ?? 0}
          aria-valuetext={readout}
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setIndex(null)}
          onKeyDown={onKey}
          onBlur={() => setIndex(null)}
          className="absolute touch-none rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          style={{ left: `${(M.left / W) * 100}%`, top: `${(M.top / H) * 100}%`, width: `${(PW / W) * 100}%`, height: `${(PH / H) * 100}%` }}
        />

        {at && crossX !== null ? (
          <div
            className="pointer-events-none absolute top-2 z-10 min-w-36 rounded-md border border-line bg-surface px-3 py-2 text-[0.85rem] shadow-sm"
            style={crossX / W > 0.6 ? { right: `${(1 - crossX / W) * 100 + 1}%` } : { left: `${(crossX / W) * 100 + 1}%` }}
          >
            <p className="text-muted">
              {xLabel} <span className="cie-num">{formatX(at[0]!.x)}</span>
            </p>
            {at.map((v, i) => (
              <p key={v.id} className="flex items-center gap-2">
                <svg width="18" height="6" aria-hidden="true">
                  <line x1="0" x2="18" y1="3" y2="3" stroke={SERIES_STYLES[i]!.color} strokeWidth={2} strokeDasharray={SERIES_STYLES[i]!.dash || undefined} />
                </svg>
                <strong className="cie-num font-semibold">{fy(v.y)}</strong>
                <span className="text-muted">{v.label}</span>
              </p>
            ))}
          </div>
        ) : null}
      </div>

      {series.length > 1 ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.88rem]" aria-label="คำอธิบายเส้นกราฟ">
          {series.map((s, i) => (
            <li key={s.id} className="flex items-center gap-2">
              <svg width="24" height="6" aria-hidden="true">
                <line x1="0" x2="24" y1="3" y2="3" stroke={SERIES_STYLES[i]!.color} strokeWidth={2} strokeDasharray={SERIES_STYLES[i]!.dash || undefined} />
              </svg>
              {s.label}
            </li>
          ))}
        </ul>
      ) : null}

      <details className="text-[0.88rem]">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-medium">ดูค่าเป็นตาราง</summary>
        <div className="mt-2 overflow-x-auto rounded-md border border-line" role="region" aria-label={`ตารางค่าของกราฟ${title}`} tabIndex={0}>
          <table className="w-full text-[0.88rem]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-left">
                <th scope="col" className="px-3 py-1.5">{xLabel}</th>
                {series.map((s) => (
                  <th key={s.id} scope="col" className="px-3 py-1.5">{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((rx) => (
                <tr key={rx} className="border-b border-line last:border-0">
                  <th scope="row" className="cie-num px-3 py-1 text-left font-normal">{formatX(rx)}</th>
                  {valuesAt(series, rx).map((v) => (
                    <td key={v.id} className="cie-num px-3 py-1">{fy(v.y)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
