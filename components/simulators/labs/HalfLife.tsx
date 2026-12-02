'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { ELEMENT_BY_SYMBOL } from '@/lib/chemistry-engine/data/elements';
import { HALF_LIFE_UNIT_TH, ISOTOPES, type Isotope } from '@/lib/chemistry-engine/data/isotopes';
import { remainingAmount, simulateDecay } from '@/lib/chemistry-engine/nuclear';
import { decayCurve, halfLifeMarkers, halfLifeSummary } from '@/lib/simulators/half-life';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { Plot } from '../Plot';
import { SimulatorShell } from '../SimulatorShell';

const NUCLEI = 400;
const STEPS = 100;
const HALF_LIVES_SHOWN = 5;
const CUSTOM = 'custom';

const MODE_TH: Record<Isotope['mode'], string> = {
  alpha: 'สลายตัวให้รังสีแอลฟา (α)',
  'beta-': 'สลายตัวให้รังสีบีตา (β)',
  IT: 'ปล่อยรังสีแกมมา (γ)',
};

const nameOf = (i: Isotope) => `${ELEMENT_BY_SYMBOL.get(i.symbol)?.nameTh ?? i.symbol}-${i.massNumber}`;
const fmt = (v: number) => Number(v.toPrecision(4)).toLocaleString('en-US');
const decimalsFor = (step: number) => Math.max(0, Math.min(6, -Math.floor(Math.log10(step))));

const PRESETS: Preset[] = [
  ...ISOTOPES.map((i) => ({ id: i.id, label: i.id, description: nameOf(i), values: {} })),
  { id: CUSTOM, label: 'สารสมมุติ', description: 'กำหนดครึ่งชีวิตเอง (ค่าสมมุติ)', values: {} },
];

/** 20 × 20 nuclei: filled = not yet decayed, hollow ring = decayed (shape, not only colour). */
function NucleiGrid({ left, label }: { left: number; label: string }) {
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={label} className="mx-auto block h-auto w-full max-w-[280px]">
      {Array.from({ length: NUCLEI }, (_, i) => {
        const x = 10 + (i % 20) * 19.5;
        const y = 10 + Math.floor(i / 20) * 19.5;
        return i < left ? (
          <circle key={i} cx={x} cy={y} r={6.5} fill="var(--primary)" />
        ) : (
          <circle key={i} cx={x} cy={y} r={5.5} fill="none" stroke="var(--border-strong)" strokeWidth={1.5} />
        );
      })}
    </svg>
  );
}

export default function HalfLife() {
  const meta = getSimulator('half-life')!;
  const [id, setId] = useState<string>('C-14');
  const [customHalfLife, setCustomHalfLife] = useState(10);
  const [n0, setN0] = useState(100);
  const [steps, setSteps] = useState(40); // time as a step index along 0 … 5 half-lives
  const [seed, setSeed] = useState(1);

  const iso = ISOTOPES.find((i) => i.id === id);
  const halfLife = iso ? iso.halfLife : customHalfLife;
  const unit = iso ? HALF_LIFE_UNIT_TH[iso.unit] : 'วัน (สมมุติ)';
  const name = iso ? nameOf(iso) : 'สารสมมุติ';
  const dt = (HALF_LIVES_SHOWN * halfLife) / STEPS;
  const t = steps * dt;
  const left = remainingAmount(n0, t, halfLife);

  // 400 nuclei × 100 steps: cheap enough to run on every render.
  const run = simulateDecay(NUCLEI, halfLife, dt, STEPS, seed);
  const nucleiLeft = run[steps] ?? 0;

  const theory = decayCurve(n0, halfLife, HALF_LIVES_SHOWN, STEPS + 1);
  const random = run.map((n, i): [number, number] => [i * dt, (n / NUCLEI) * n0]);
  const summary = `${halfLifeSummary({ name, n0, t, halfLife, timeUnit: unit, amountUnit: 'g' })} ในแบบจำลองสุ่มเหลือนิวเคลียส ${nucleiLeft} จาก ${NUCLEI} นิวเคลียส`;

  const readouts: Readout[] = [
    { label: 'เวลาที่ผ่านไป', value: fmt(t), unit },
    { label: 'จำนวนครึ่งชีวิตที่ผ่านไป', value: fmt(t / halfLife) },
    { label: 'ปริมาณที่เหลือ', value: fmt(left), unit: 'g', highlight: true },
    { label: 'เหลือจากเริ่มต้น', value: fmt((left / n0) * 100), unit: '%' },
    { label: 'นิวเคลียสที่ยังไม่สลาย (แบบจำลองสุ่ม)', value: `${nucleiLeft} / ${NUCLEI}`, hint: 'สุ่มแต่ละนิวเคลียส จึงใกล้เส้นทฤษฎีแต่ไม่ตรงทุกจุด' },
  ];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={id}
      onPreset={(p) => {
        setId(p);
        setSteps(40);
      }}
      extraControls={
        <>
          {iso ? (
            <p className="text-[0.9rem]">
              <strong className="font-semibold">{name}</strong> {MODE_TH[iso.mode]} กลายเป็น {iso.daughter} · ครึ่งชีวิต{' '}
              <span className="cie-num">
                {fmt(iso.halfLife)} ± {fmt(iso.uncertainty)}
              </span>{' '}
              {HALF_LIFE_UNIT_TH[iso.unit]}
            </p>
          ) : (
            <Slider label="ครึ่งชีวิตของสารสมมุติ" value={customHalfLife} min={1} max={50} step={1} unit="วัน" onChange={setCustomHalfLife} />
          )}
          <Slider label="ปริมาณเริ่มต้น" value={n0} min={1} max={1000} step={1} unit="g" onChange={setN0} />
          <Slider
            label="เวลาที่ผ่านไป"
            value={Number(t.toFixed(decimalsFor(dt)))}
            min={0}
            max={HALF_LIVES_SHOWN * halfLife}
            step={dt}
            decimals={decimalsFor(dt)}
            unit={unit}
            onChange={(v) => setSteps(Math.round(v / dt))}
          />
          <Button variant="outline" icon="reset" onClick={() => setSeed((s) => s + 1)}>
            สุ่มการสลายตัวใหม่
          </Button>
        </>
      }
      equations={['N = N₀ × (1/2)^(t / t½)', 'ทุก ๆ หนึ่งครึ่งชีวิต ปริมาณที่เหลือลดลงครึ่งหนึ่ง', 'ครึ่งชีวิตจาก LNHB/DDEP (ฝรั่งเศส)']}
    >
      <Plot
        title={`ปริมาณ${name}ที่เหลือ`}
        desc={`ปริมาณลดลงครึ่งหนึ่งทุก ${fmt(halfLife)} ${unit} จาก ${fmt(n0)} g ตอนเริ่มต้น`}
        xLabel={`เวลา (${unit})`}
        yLabel="ปริมาณที่เหลือ (g)"
        xDomain={[0, HALF_LIVES_SHOWN * halfLife]}
        yDomain={[0, n0]}
        markers={halfLifeMarkers(halfLife, HALF_LIVES_SHOWN)}
        series={[
          { id: 'theory', label: 'ตามสูตร', points: theory },
          { id: 'random', label: 'แบบจำลองสุ่ม', points: random },
        ]}
      />
      <NucleiGrid left={nucleiLeft} label={`แบบจำลองนิวเคลียส ${NUCLEI} ตัว ยังไม่สลาย ${nucleiLeft} ตัว (จุดทึบ) สลายแล้ว ${NUCLEI - nucleiLeft} ตัว (วงกลมกลวง)`} />
      <p className="text-center text-[0.85rem] text-muted">จุดทึบ = ยังไม่สลาย · วงกลมกลวง = สลายแล้ว</p>
    </SimulatorShell>
  );
}
