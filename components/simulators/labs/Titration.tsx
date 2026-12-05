'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { solvePH, type AcidBaseSpecies } from '@/lib/chemistry-engine/acid-base';
import { WEAK_ELECTROLYTES } from '@/lib/chemistry-engine/data/acid-constants';
import { INDICATORS } from '@/lib/chemistry-engine/data/indicators';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { END_POINT_TOLERANCE, indicatorColor, ph2, suitableIndicators, titrationView } from '@/lib/simulators/acid-base';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { Plot } from '../Plot';
import { SimulatorShell } from '../SimulatorShell';

type Kind = 'sa-sb' | 'wa-sb' | 'wb-sa';
const KINDS: { id: Kind; label: string }[] = [
  { id: 'sa-sb', label: 'กรดแก่ (HCl) ด้วยเบสแก่ (NaOH)' },
  { id: 'wa-sb', label: 'กรดอ่อนด้วยเบสแก่ (NaOH)' },
  { id: 'wb-sa', label: 'เบสอ่อนด้วยกรดแก่ (HCl)' },
];
const PRESETS: Preset[] = KINDS.map((k) => ({ id: k.id, label: k.label, values: {} }));
const DROP = 0.05;
const VA = 25;

export default function Titration() {
  const meta = getSimulator('titration')!;
  const [kind, setKind] = useState<Kind>('sa-sb');
  const [ca, setCa] = useState(0.1);
  const [ct, setCt] = useState(0.1);
  const [added, setAdded] = useState(0);
  const [indId, setIndId] = useState(INDICATORS[0]?.id ?? '');
  const acids = WEAK_ELECTROLYTES.filter((w) => w.kind === 'weak-acid');
  const bases = WEAK_ELECTROLYTES.filter((w) => w.kind === 'weak-base');
  const [weakAcidId, setWeakAcidId] = useState(acids[0]?.id ?? '');
  const [weakBaseId, setWeakBaseId] = useState(bases[0]?.id ?? '');
  const ind = INDICATORS.find((i) => i.id === indId) ?? null;

  const weak = kind === 'wa-sb' ? acids.find((a) => a.id === weakAcidId) : kind === 'wb-sa' ? bases.find((b) => b.id === weakBaseId) : undefined;
  const analyte: AcidBaseSpecies & { volumeCm3: number } =
    kind === 'sa-sb' ? { kind: 'strong-acid', c: ca, volumeCm3: VA } : { kind: weak!.kind, c: ca, K: weak!.K, volumeCm3: VA };
  const titrant: AcidBaseSpecies = { kind: kind === 'wb-sa' ? 'strong-acid' : 'strong-base', c: ct };
  const analyteName = kind === 'sa-sb' ? 'HCl' : prettyFormula(weak!.formula);
  const titrantName = titrant.kind === 'strong-acid' ? 'HCl' : 'NaOH';
  const acidInFlask = kind !== 'wb-sa';

  const view = titrationView({ analyte, titrant }, ind);
  const v = view.ok ? view.value : null;
  const maxV = v ? Math.round(Math.max(2 * v.veq, v.veq + 5) * 10) / 10 : 50;
  const vNow = Math.min(added, maxV);
  const total = VA + vNow;
  const now = solvePH([
    { kind: analyte.kind, c: (ca * VA) / total, ...(analyte.K ? { K: analyte.K } : {}) },
    ...(vNow > 0 ? [{ kind: titrant.kind, c: (ct * vNow) / total }] : []),
  ]);
  const pHnow = now.ok ? now.value.pH : Number.NaN;
  const col = ind && now.ok ? indicatorColor(ind, pHnow) : null;
  const good = v ? suitableIndicators(v, INDICATORS, acidInFlask) : [];

  const summary = v
    ? `ไทเทรต ${analyteName} ${ca} mol/dm³ ${VA} cm³ ด้วย ${titrantName} ${ct} mol/dm³ · เติมแล้ว ${vNow.toFixed(2)} cm³ pH ${ph2(pHnow)}${col ? ` ${ind!.nameTh}${col.colorTh}` : ''} · จุดสมมูลที่ ${v.veq.toFixed(2)} cm³ pH ${ph2(v.pHeq)}`
    : view.ok
      ? ''
      : view.reasonTh;

  const readouts: Readout[] = v
    ? [
        { label: `${titrantName} ที่เติม`, value: vNow.toFixed(2), unit: 'cm³' },
        { label: 'pH ตอนนี้', value: ph2(pHnow), highlight: true },
        ...(col ? [{ label: `สี${ind!.nameTh}`, value: col.colorTh }] : []),
        { label: 'จุดสมมูล', value: v.veq.toFixed(2), unit: 'cm³', hint: `pH ที่จุดสมมูล ${ph2(v.pHeq)}` },
        ...(ind
          ? [
              v.endPoint !== null
                ? { label: `จุดยุติ (${ind.nameTh})`, value: v.endPoint.toFixed(2), unit: 'cm³', hint: `ต่างจากจุดสมมูล ${v.endPointError! >= 0 ? '+' : '−'}${Math.abs(v.endPointError!).toFixed(2)} cm³` }
                : { label: `จุดยุติ (${ind.nameTh})`, value: 'ไม่มี', hint: 'สารละลายเป็นสีกลางหรือเลยไปแล้วตั้งแต่ก่อนเริ่มไทเทรต อินดิเคเตอร์นี้ใช้ไม่ได้' },
            ]
          : []),
        ...(v.endPoint !== null
          ? [{ label: `ถ้าไม่ทราบความเข้มข้นของ ${analyteName}`, value: ((ct * v.endPoint) / VA).toPrecision(3), unit: 'mol/dm³', hint: `${ct} × ${v.endPoint.toFixed(2)} ÷ ${VA} (ใช้ปริมาตรที่จุดยุติ)` }]
          : []),
      ]
    : [{ label: 'ผล', value: 'คำนวณไม่ได้' }];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={kind}
      onPreset={(id) => {
        setKind(id as Kind);
        setAdded(0);
      }}
      equations={[
        'จุดสมมูล: โมลของกรด = โมลของเบส (1 : 1) → C₁V₁ = C₂V₂',
        'จุดยุติ: อินดิเคเตอร์เปลี่ยนเป็นสีกลาง (pH ตรงกลางช่วงเปลี่ยนสี) ควรอยู่ใกล้จุดสมมูลที่สุด',
        `เครื่องนี้นับว่าอินดิเคเตอร์เหมาะสมเมื่อจุดยุติห่างจากจุดสมมูลไม่เกิน ${END_POINT_TOLERANCE} cm³ (ประมาณ 2 หยด) เป็นเกณฑ์ของเครื่องเอง`,
        'pH คำนวณแบบไม่ประมาณ คิดการแตกตัวของน้ำด้วย',
      ]}
      extraControls={
        <div className="grid gap-4">
          <ChoiceGroup legend="ชนิดการไทเทรต" value={kind} options={KINDS} onChange={(k) => {
              setKind(k);
              setAdded(0);
            }} />
          {kind === 'wa-sb' && acids.length > 0 && (
            <ChoiceGroup legend="กรดอ่อนในขวด" value={weakAcidId} options={acids.map((a) => ({ id: a.id, label: `${prettyFormula(a.formula)} ${a.nameTh}` }))} onChange={setWeakAcidId} />
          )}
          {kind === 'wb-sa' && bases.length > 0 && (
            <ChoiceGroup legend="เบสอ่อนในขวด" value={weakBaseId} options={bases.map((b) => ({ id: b.id, label: `${prettyFormula(b.formula)} ${b.nameTh}` }))} onChange={setWeakBaseId} />
          )}
          <Slider label={`ความเข้มข้นของ ${analyteName} (${VA} cm³ ในขวด)`} value={ca} min={0.01} max={0.5} step={0.01} decimals={2} unit="mol/dm³" onChange={(x) => {
              setCa(x);
              setAdded(0);
            }} />
          <Slider label={`ความเข้มข้นของ ${titrantName} ในบิวเรตต์`} value={ct} min={0.01} max={0.5} step={0.01} decimals={2} unit="mol/dm³" onChange={(x) => {
              setCt(x);
              setAdded(0);
            }} />
          {INDICATORS.length > 0 && (
            <label className="grid gap-1 text-[0.9rem] font-medium">
              อินดิเคเตอร์
              <select value={indId} onChange={(e) => setIndId(e.target.value)} className="min-h-11 rounded-sm border border-line-strong bg-surface px-3">
                {INDICATORS.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.nameTh} (pH {i.low.toFixed(1)}–{i.high.toFixed(1)})
                  </option>
                ))}
              </select>
            </label>
          )}
          <Slider label={`${titrantName} ที่เติม`} value={Number(vNow.toFixed(2))} min={0} max={maxV} step={DROP} decimals={2} unit="cm³" onChange={setAdded} />
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" size="sm" onClick={() => setAdded((x) => Math.min(maxV, x + DROP))}>
              +1 หยด
            </Button>
            <Button variant="outline" size="sm" onClick={() => setAdded((x) => Math.min(maxV, x + 1))}>
              +1 cm³
            </Button>
            <Button variant="secondary" size="sm" icon="reset" onClick={() => setAdded(0)}>
              เริ่มใหม่
            </Button>
          </div>
        </div>
      }
    >
      {v && (
        <>
          {col && (
            <div className="flex items-center gap-3">
              <span aria-hidden className="inline-block h-12 w-10 rounded-b-[1.2rem] border-2 border-line-strong" style={{ background: col.css }} />
              <p className="text-[0.95rem]">
                สีในขวด: <span className="font-semibold">{col.colorTh}</span>
              </p>
            </div>
          )}
          <Plot
            title={`กราฟการไทเทรต ${analyteName} ด้วย ${titrantName}`}
            desc={summary}
            xLabel={`ปริมาตร ${titrantName} (cm³)`}
            yLabel="pH"
            xDomain={[0, maxV]}
            yDomain={[0, 14]}
            series={[
              { id: 'curve', label: 'pH', points: v.curve.map((p) => [p.v, p.pH] as [number, number]) },
              { id: 'now', label: 'ตอนนี้', points: [[vNow, pHnow]] },
            ]}
            markers={[{ x: v.veq, label: 'จุดสมมูล' }, ...(v.endPoint !== null ? [{ x: v.endPoint, label: 'จุดยุติ' }] : [])]}
          />
          <p className="text-[0.92rem]">
            อินดิเคเตอร์ที่เหมาะกับการไทเทรตนี้: {good.length ? good.map((g) => `${g.nameTh} (${g.low.toFixed(1)}–${g.high.toFixed(1)})`).join(', ') : 'ไม่มีในรายการ'}
          </p>
          {v.half && (
            <p className="rounded-sm border border-line px-3 py-2 text-[0.9rem]">
              <span className="font-semibold">เสริม (ไม่ออกข้อสอบ):</span> ที่ครึ่งหนึ่งของจุดสมมูล ({v.half.v.toFixed(2)} cm³) {analyte.kind === 'weak-acid' ? `pH ≈ pKa = ${ph2(v.half.pK)} (เครื่องคำนวณได้ pH ${ph2(v.half.pH)})` : `pOH ≈ pKb = ${ph2(v.half.pK)} (เครื่องคำนวณได้ pOH ${ph2(14 - v.half.pH)})`}
            </p>
          )}
        </>
      )}
      {!view.ok && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {view.reasonTh}
        </p>
      )}
    </SimulatorShell>
  );
}
