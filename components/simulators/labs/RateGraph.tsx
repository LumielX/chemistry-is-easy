'use client';

import { useId, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Slider } from '@/components/ui/Slider';
import { RATE_DATASETS } from '@/lib/chemistry-engine/data/rate-datasets';
import { formatSci } from '@/lib/simulators/mole-calculator';
import { SERIES_STYLES } from '@/lib/simulators/plot';
import { KIND_TH, averageBetween, energyDiagram, energySummary, tangentAt, type Point } from '@/lib/simulators/rate-graph';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { Plot } from '../Plot';
import { SimulatorShell } from '../SimulatorShell';

const PRESETS: Preset[] = RATE_DATASETS.map((d) => ({ id: d.id, label: d.labelTh, description: d.conditionsTh, values: {} }));

const fmt = (x: number) => formatSci(x).replace('-', '−');

/** Energy diagram drawn in SVG: reactants, products, the hump with and without a catalyst. */
function EnergyPicture({ deltaH, ea, eaCatalyst }: { deltaH: number; ea: number; eaCatalyst: number }) {
  const d = energyDiagram({ deltaH, ea, eaCatalyst });
  if (!d.ok) {
    return (
      <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
        {d.reasonTh}
      </p>
    );
  }
  const v = d.value;
  const W = 440;
  const H = 300;
  const L = 56;
  const R = 16;
  const T = 24;
  const B = 44;
  const lo = Math.min(0, deltaH) - 20;
  const hi = ea + 30;
  const X = (x: number) => L + x * (W - L - R);
  const Y = (e: number) => T + ((hi - e) / (hi - lo)) * (H - T - B);
  const path = (pts: Point[]) => pts.map(([x, e], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(e).toFixed(1)}`).join(' ');
  const arrow = (x: number, from: number, to: number) => {
    const dir = to > from ? -1 : 1; // SVG y grows downwards
    const yTo = Y(to);
    return (
      <>
        <line x1={X(x)} x2={X(x)} y1={Y(from)} y2={yTo} stroke="var(--text)" strokeWidth={1.5} />
        <path d={`M${X(x) - 5},${yTo + dir * 8} L${X(x)},${yTo} L${X(x) + 5},${yTo + dir * 8}`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
      </>
    );
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`แผนภาพพลังงาน: ${energySummary(v)}`} className="block h-auto w-full">
      <line x1={L} x2={L} y1={T - 10} y2={H - B} stroke="var(--border-strong)" strokeWidth={1.5} />
      <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="var(--border-strong)" strokeWidth={1.5} />
      <text x={18} y={(T + H - B) / 2} transform={`rotate(-90 18 ${(T + H - B) / 2})`} textAnchor="middle" fontSize={14} fill="var(--text)">
        พลังงาน
      </text>
      <text x={(L + W - R) / 2} y={H - 14} textAnchor="middle" fontSize={14} fill="var(--text)">
        การดำเนินไปของปฏิกิริยา
      </text>
      {/* reactant and product levels */}
      <line x1={X(0)} x2={X(1)} y1={Y(0)} y2={Y(0)} stroke="var(--border-strong)" strokeDasharray="4 4" />
      <line x1={X(0.5)} x2={X(1)} y1={Y(deltaH)} y2={Y(deltaH)} stroke="var(--border-strong)" strokeDasharray="4 4" />
      <path d={path(v.path)} fill="none" stroke={SERIES_STYLES[0]!.color} strokeWidth={3} />
      <path d={path(v.pathCatalyst)} fill="none" stroke={SERIES_STYLES[1]!.color} strokeWidth={3} strokeDasharray={SERIES_STYLES[1]!.dash} />
      {/* guides from each peak to its arrow on the left */}
      <line x1={X(0.06)} x2={X(0.5)} y1={Y(ea)} y2={Y(ea)} stroke="var(--border-strong)" strokeDasharray="2 4" />
      <line x1={X(0.13)} x2={X(0.5)} y1={Y(eaCatalyst)} y2={Y(eaCatalyst)} stroke="var(--border-strong)" strokeDasharray="2 4" />
      {arrow(0.06, 0, ea)}
      {arrow(0.13, 0, eaCatalyst)}
      {deltaH !== 0 && arrow(0.9, 0, deltaH)}
      <text x={X(0.06) + 5} y={Y((ea * 3) / 4)} fontSize={14} fill="var(--text)">
        Ea
      </text>
      <text x={X(0.13) + 5} y={Y(eaCatalyst / 2)} fontSize={14} fill="var(--text)">
        Ea′
      </text>
      {deltaH !== 0 && (
        <text x={X(0.9) - 6} y={Y(deltaH / 2) + 5} textAnchor="end" fontSize={14} fill="var(--text)">
          ΔH
        </text>
      )}
      <text x={X(0.01)} y={Y(0) + 18} fontSize={13} fill="var(--text)">
        สารตั้งต้น
      </text>
      <text x={X(0.99)} y={deltaH > 0 ? Y(deltaH) - 8 : Y(deltaH) + 18} textAnchor="end" fontSize={13} fill="var(--text)">
        ผลิตภัณฑ์
      </text>
    </svg>
  );
}

export default function RateGraph() {
  const meta = getSimulator('rate-graph')!;
  const energyId = useId();
  const [datasetId, setDatasetId] = useState(RATE_DATASETS[0]!.id);
  const ds = RATE_DATASETS.find((d) => d.id === datasetId) ?? RATE_DATASETS[0]!;
  const [seriesName, setSeriesName] = useState(ds.series[0]!.name);
  const series = ds.series.find((s) => s.name === seriesName) ?? ds.series[0]!;
  const times = series.points.map((p) => p[0]);
  const tMin = times[0]!;
  const tMax = times[times.length - 1]!;
  const step = times.length > 1 ? times[1]! - times[0]! : 1;
  const [t1, setT1] = useState(tMin);
  const [t2, setT2] = useState(tMin + 4 * step);
  const [tt, setTt] = useState(tMin + 2 * step);
  const [deltaH, setDeltaH] = useState(-50);
  const [ea, setEa] = useState(80);
  const [eaCat, setEaCat] = useState(40);

  const u = ds.timeUnit;
  const avg = averageBetween(series.points, t1, t2, series.coefficient);
  const tan = tangentAt(series.points, tt, series.coefficient, (tMax - tMin) / 6);
  const rateUnit = `mol/(dm³·${u})`;

  const readouts: Readout[] = [
    {
      label: `อัตราเฉลี่ยช่วง ${t1}–${t2} ${u}`,
      value: avg.ok ? fmt(avg.value.rate) : '–',
      unit: rateUnit,
      highlight: true,
      ...(avg.ok ? { hint: `|${fmt(avg.value.c2)} − ${fmt(avg.value.c1)}| ÷ (${t2} − ${t1})${series.coefficient > 1 ? ` ÷ ${series.coefficient}` : ''}` } : {}),
    },
    {
      label: `อัตรา ณ เวลา ${tt} ${u} (จากความชันของเส้นสัมผัส)`,
      value: tan.ok ? fmt(tan.value.rate) : '–',
      unit: rateUnit,
      highlight: true,
      ...(tan.ok ? { hint: `ความชัน ${fmt(tan.value.slope)}${series.coefficient > 1 ? ` ÷ ${series.coefficient}` : ''} ไม่คิดเครื่องหมาย` } : {}),
    },
    { label: `สัมประสิทธิ์ของ ${series.name} ในสมการ`, value: String(series.coefficient) },
  ];

  const allC = ds.series.flatMap((s) => s.points.map((p) => p[1]));
  const yMax = Math.max(...allC) * 1.1;
  const plotSeries = [
    ...ds.series.map((s) => ({ id: s.name, label: `[${s.name}]`, points: s.points.map((p) => [p[0], p[1]] as [number, number]) })),
    ...(avg.ok ? [{ id: 'secant', label: 'เส้นตัด (อัตราเฉลี่ย)', endLabel: false as const, points: [[t1, avg.value.c1], [t2, avg.value.c2]] as [number, number][] }] : []),
    ...(tan.ok ? [{ id: 'tangent', label: 'เส้นสัมผัส', endLabel: false as const, points: tan.value.line.map((p) => [p[0], p[1]] as [number, number]) }] : []),
  ];

  const summary =
    `${ds.labelTh} (${ds.equation}) · ${series.role === 'reactant' ? 'สารตั้งต้น' : 'ผลิตภัณฑ์'} ${series.name} · ` +
    (avg.ok ? `อัตราเฉลี่ยช่วง ${t1}–${t2} ${u} = ${fmt(avg.value.rate)} ${rateUnit}` : avg.reasonTh) +
    ' · ' +
    (tan.ok ? `อัตรา ณ ${tt} ${u} = ${fmt(tan.value.rate)} ${rateUnit}` : tan.reasonTh);

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS.length > 1 ? PRESETS : []}
      activePreset={datasetId}
      onPreset={(id) => {
        const d = RATE_DATASETS.find((x) => x.id === id)!;
        const ts = d.series[0]!.points.map((p) => p[0]);
        const st = ts.length > 1 ? ts[1]! - ts[0]! : 1;
        setDatasetId(id);
        setSeriesName(d.series[0]!.name);
        setT1(ts[0]!);
        setT2(ts[0]! + 4 * st);
        setTt(ts[0]! + 2 * st);
      }}
      equations={[
        'อัตราเฉลี่ย = |Δความเข้มข้น| ÷ Δเวลา ÷ สัมประสิทธิ์ของสารนั้น',
        'อัตรา ณ เวลาหนึ่ง = |ความชันของเส้นสัมผัส| ÷ สัมประสิทธิ์',
        'ความชันในเครื่องนี้ประมาณจากจุดข้อมูลสองข้างของเวลานั้น (ผลต่างกลาง)',
        'ตัวเร่งปฏิกิริยาลด Ea แต่ไม่เปลี่ยน ΔH',
      ]}
      extraControls={
        <div className="grid gap-4">
          <ChoiceGroup legend="คิดอัตราจากสาร" value={series.name} options={ds.series.map((s) => ({ id: s.name, label: `${s.name} (${s.role === 'reactant' ? 'สารตั้งต้น' : 'ผลิตภัณฑ์'})` }))} onChange={setSeriesName} />
          <Slider label="เวลาเริ่ม t₁" value={t1} min={tMin} max={tMax - step} step={step} unit={u} onChange={(v) => {
              setT1(v);
              if (t2 <= v) setT2(v + step);
            }} />
          <Slider label="เวลาสุดท้าย t₂" value={t2} min={tMin + step} max={tMax} step={step} unit={u} onChange={(v) => {
              setT2(v);
              if (t1 >= v) setT1(v - step);
            }} />
          <Slider label="เวลาที่วาดเส้นสัมผัส" value={tt} min={tMin} max={tMax} step={step / 5} decimals={step / 5 < 1 ? 1 : 0} unit={u} onChange={setTt} />
        </div>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        {ds.hypothetical ? <Badge tone="warn">ข้อมูลสมมุติ</Badge> : <Badge tone="info">ข้อมูลจากการทดลอง</Badge>}
        <span className="text-[0.9rem] text-muted">{ds.conditionsTh}</span>
      </div>
      <Plot
        title={`ความเข้มข้นกับเวลา: ${ds.labelTh}`}
        desc={summary}
        xLabel={`เวลา (${u})`}
        yLabel="ความเข้มข้น (mol/dm³)"
        xDomain={[tMin, tMax]}
        yDomain={[0, yMax]}
        series={plotSeries}
      />
      {!tan.ok && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {tan.reasonTh}
        </p>
      )}
      {ds.source && (
        <p className="text-[0.85rem] text-muted">
          ที่มา: <a href={ds.source.url} className="underline">{ds.source.title}</a> ({ds.source.publisher}, เข้าถึง {ds.source.accessed})
        </p>
      )}

      <section aria-labelledby={energyId} className="grid gap-3 border-t border-line pt-4">
        <h3 id={energyId} className="text-[1.05rem] font-semibold">
          แผนภาพพลังงาน <Badge tone="warn">ค่าสมมุติ</Badge>
        </h3>
        <div className="grid gap-3">
          <Slider label="ΔH" value={deltaH} min={-150} max={150} step={10} unit="kJ/mol" onChange={setDeltaH} />
          <Slider label="Ea" value={ea} min={20} max={250} step={10} unit="kJ/mol" onChange={setEa} />
          <Slider label="Ea เมื่อมีตัวเร่ง" value={eaCat} min={10} max={240} step={10} unit="kJ/mol" onChange={setEaCat} />
        </div>
        <EnergyPicture deltaH={deltaH} ea={ea} eaCatalyst={eaCat} />
        <p className="text-[0.9rem]">
          {deltaH < 0 ? KIND_TH.exothermic : deltaH > 0 ? KIND_TH.endothermic : KIND_TH.thermoneutral} · เส้นทึบ: ไม่มีตัวเร่ง (Ea) · เส้นประ: มีตัวเร่ง (Ea′) · ΔH เท่ากันทั้งสองเส้น
        </p>
      </section>
    </SimulatorShell>
  );
}
