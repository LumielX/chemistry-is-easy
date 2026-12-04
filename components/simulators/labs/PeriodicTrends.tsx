'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { TREND_INFO, type TrendKey } from '@/lib/chemistry-engine/periodic';
import { ionicAlongGroup, trendAlong, trendSummary, type Along } from '@/lib/simulators/periodic-trends';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { Plot } from '../Plot';
import { SimulatorShell } from '../SimulatorShell';

const PROPERTIES = (Object.keys(TREND_INFO) as TrendKey[]).map((id) => ({ id, label: TREND_INFO[id].labelTh }));
const KINDS = [
  { id: 'period', label: 'ตามคาบ (ซ้ายไปขวา)' },
  { id: 'group', label: 'ตามหมู่ (บนลงล่าง)' },
] as const;
type Kind = (typeof KINDS)[number]['id'];
const MAX_N: Record<Kind, number> = { period: 7, group: 18 };

const SCENARIOS: { preset: Preset; prop: TrendKey; along: Along }[] = [
  { preset: { id: 'p3-ie', label: 'คาบ 3 · IE₁', values: {} }, prop: 'ionizationEnergy', along: { kind: 'period', n: 3 } },
  { preset: { id: 'g1-ie', label: 'หมู่ 1 · IE₁', values: {} }, prop: 'ionizationEnergy', along: { kind: 'group', n: 1 } },
  { preset: { id: 'p2-en', label: 'คาบ 2 · EN', values: {} }, prop: 'electronegativity', along: { kind: 'period', n: 2 } },
  { preset: { id: 'g17-en', label: 'หมู่ 17 · EN', values: {} }, prop: 'electronegativity', along: { kind: 'group', n: 17 } },
];

const fmt = (v: number) => String(Number(v.toPrecision(4)));

export default function PeriodicTrends() {
  const meta = getSimulator('periodic-trends')!;
  const [prop, setProp] = useState<TrendKey>('ionizationEnergy');
  const [along, setAlong] = useState<Along>({ kind: 'period', n: 3 });
  const [active, setActive] = useState<string | null>('p3-ie');

  const info = TREND_INFO[prop];
  const line = trendAlong(prop, along);
  const summary = trendSummary(prop, along);
  const symbolAt = (x: number) => line.elements[x - 1]?.symbol ?? String(x);
  const ions = prop === 'atomicRadius' && along.kind === 'group' ? ionicAlongGroup(along.n) : null;
  const values = line.points.map((p) => p[1]);
  const allValues = [...values, ...(ions?.points.map((p) => p[1]).filter(Number.isFinite) ?? [])];
  const hi = line.points.length ? line.points[values.indexOf(Math.max(...values))]! : null;
  const lo = line.points.length ? line.points[values.indexOf(Math.min(...values))]! : null;
  const unit = info.unit || undefined;

  const readouts: Readout[] = [
    { label: 'ค่าสูงสุด', value: hi ? `${symbolAt(hi[0])} ${fmt(hi[1])}` : '—', unit, highlight: true },
    { label: 'ค่าต่ำสุด', value: lo ? `${symbolAt(lo[0])} ${fmt(lo[1])}` : '—', unit },
    { label: 'ธาตุบนเส้นนี้', value: String(line.elements.length) },
    { label: 'ไม่มีข้อมูล', value: line.missing.length ? line.missing.join(', ') : 'ไม่มี', hint: 'ไม่ประมาณค่าแทน' },
  ];

  const pick = (id: string) => {
    const s = SCENARIOS.find((x) => x.preset.id === id)!;
    setProp(s.prop);
    setAlong(s.along);
    setActive(id);
  };
  const change = (next: Partial<{ prop: TrendKey; along: Along }>) => {
    if (next.prop) setProp(next.prop);
    if (next.along) setAlong(next.along);
    setActive(null);
  };
  const where = along.kind === 'period' ? `คาบที่ ${along.n}` : `หมู่ที่ ${along.n}`;

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={SCENARIOS.map((s) => s.preset)}
      activePreset={active}
      onPreset={pick}
      extraControls={
        <>
          <ChoiceGroup legend="สมบัติ" value={prop} options={PROPERTIES} onChange={(p) => change({ prop: p })} />
          <ChoiceGroup legend="ดูแนวโน้ม" value={along.kind} options={KINDS} onChange={(k) => change({ along: { kind: k, n: Math.min(along.n, MAX_N[k]) } })} />
          <Slider
            label={along.kind === 'period' ? 'คาบที่' : 'หมู่ที่'}
            value={along.n}
            min={1}
            max={MAX_N[along.kind]}
            step={1}
            onChange={(n) => change({ along: { kind: along.kind, n } })}
          />
        </>
      }
      equations={[
        'ไม่มีการคำนวณ ค่าทุกค่ามาจากตารางข้อมูล',
        'EN, IE₁ และสัมพรรคภาพอิเล็กตรอน: PubChem · รัศมีโคเวเลนต์: Cordero (2008) · รัศมีไอออน: Shannon (1976)',
        'ธาตุที่แหล่งไม่มีค่า แสดงว่าไม่มีข้อมูล ไม่ประมาณค่าแทน',
      ]}
    >
      {line.points.length ? (
        <Plot
          title={`${info.labelTh} ${where}`}
          desc={summary}
          xLabel={along.kind === 'period' ? `ธาตุใน${where} (เรียงตามหมู่)` : `ธาตุใน${where} (เรียงตามคาบ)`}
          yLabel={info.unit ? `${info.labelTh} (${info.unit})` : info.labelTh}
          xDomain={[1, line.elements.length]}
          yDomain={[Math.min(0, ...allValues), Math.max(...allValues) * 1.1]}
          xTicks={line.elements.map((_, i) => i + 1)}
          formatX={symbolAt}
          series={[
            // Every element gets a point; missing or excluded ones are NaN so the line breaks instead of bridging the gap.
            { id: prop, label: info.labelTh, points: line.elements.map((_, i): [number, number] => [i + 1, line.points.find((p) => p[0] === i + 1)?.[1] ?? Number.NaN]) },
            ...(ions ? [{ id: 'ionic', label: ions.label, points: ions.points }] : []),
          ]}
        />
      ) : null}
      {ions?.note ? <p className="text-[0.88rem] text-muted">{ions.note}</p> : null}
      <p className="text-[0.88rem] text-muted">
        ดูค่าเดียวกันเป็นแผนที่สีบนตารางธาตุทั้งตารางได้ที่{' '}
        <Link href="/periodic-table" className="text-accent-ink underline underline-offset-4">
          ตารางธาตุ
        </Link>
      </p>
      {line.points.length ? null : (
        <p className="rounded-sm border border-dashed border-line-strong bg-surface-2 px-4 py-6 text-muted">{summary}</p>
      )}
    </SimulatorShell>
  );
}
