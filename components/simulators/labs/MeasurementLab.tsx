'use client';

import clsx from 'clsx';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { INSTRUMENTS, instrument, type Instrument } from '@/lib/chemistry-engine/data/instruments';
import { ESTIMATE_LENIENCY_STEPS, checkReading, readInstrument } from '@/lib/chemistry-engine/measurement';
import { combine, countSigFigs, type Op } from '@/lib/chemistry-engine/sigfig';
import { measurementSummary, selectionSummary } from '@/lib/simulators/measurement-lab';
import { getSimulator } from '@/lib/simulators/registry';
import type { Readout } from '@/lib/simulators/types';
import { SimulatorShell } from '../SimulatorShell';
import { GlasswareScale } from './GlasswareScale';

type Mode = 'read' | 'choose' | 'calc';
const MODES: { id: Mode; label: string }[] = [
  { id: 'read', label: 'อ่านค่า' },
  { id: 'choose', label: 'เลือกอุปกรณ์' },
  { id: 'calc', label: 'คำนวณ' },
];

const READABLE = ['buret-50', 'cylinder-10', 'cylinder-100', 'balance-analytical', 'balance-toploading'];
const START: Record<string, number> = {
  'buret-50': 23.472,
  'cylinder-10': 7.436,
  'cylinder-100': 63.38,
  'balance-analytical': 2.04718,
  'balance-toploading': 125.3368,
};
const RANGE: Record<string, [number, number]> = {
  'buret-50': [0.5, 49.5],
  'cylinder-10': [1, 9.8],
  'cylinder-100': [10, 98],
  'balance-analytical': [0.05, 50],
  'balance-toploading': [1, 500],
};

const TASKS: { id: string; volume: number; use: 'delivery' | 'contain'; label: string }[] = [
  { id: 't25', volume: 25, use: 'delivery', label: 'ถ่ายสารละลาย 25.00 mL ลงขวดรูปกรวยเพื่อไทเทรต' },
  { id: 't250', volume: 250, use: 'contain', label: 'เตรียมสารละลายให้มีปริมาตร 250.0 mL พอดี' },
  { id: 't37', volume: 37.5, use: 'delivery', label: 'หยดสารละลายออกไป 37.5 mL โดยรู้ปริมาตรที่ใช้' },
];
const GLASS = INSTRUMENTS.filter((i) => i.unit === 'mL');

function Radio<T extends string>({ legend, value, options, onChange }: { legend: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-[0.85rem] font-semibold text-muted">{legend}</legend>
      <div className="grid gap-1.5">
        {options.map((o) => (
          <label
            key={o.id}
            className={clsx(
              'flex min-h-11 cursor-pointer items-center gap-2 rounded-sm border px-3 text-[0.9rem] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent',
              value === o.id ? 'border-transparent bg-accent-soft text-accent-ink' : 'border-line hover:border-line-strong',
            )}
          >
            <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} className="h-4 w-4" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Words for where the meniscus is, so the picture is usable without seeing it (it never gives the reading). */
function describeLevel(inst: Instrument, level: number): string {
  const d = inst.division!;
  // Name the marks the way the scale prints them: 63 and 64 on a 1 mL cylinder, 23.4 and 23.5 on a buret.
  const dp = Math.max(0, Math.round(-Math.log10(d)));
  const lo = Math.floor(level / d + 1e-9) * d;
  const hi = lo + d;
  const frac = (level - lo) / d;
  const mark = (v: number) => v.toFixed(dp);
  const near = frac < 0.35 ? `ค่อนไปทางขีด ${mark(lo)}` : frac > 0.65 ? `ค่อนไปทางขีด ${mark(hi)}` : 'อยู่ราวกลางช่อง';
  return `ภาพขยายสเกลของ${inst.nameTh} จุดต่ำสุดของส่วนโค้งอยู่ระหว่างขีด ${mark(lo)} กับ ${mark(hi)} mL ${near}`;
}

export default function MeasurementLab() {
  const meta = getSimulator('measurement-lab')!;
  // A lesson can show the same simulator more than once, so ids must be per instance.
  const readingId = `${useId()}-reading`;
  const [mode, setMode] = useState<Mode>('read');

  // Read mode
  const [instId, setInstId] = useState('buret-50');
  const [level, setLevel] = useState(START['buret-50']!);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<{ ok: boolean; typed: string; reason: string } | null>(null);
  const inst = instrument(instId);
  const reading = readInstrument(inst, level);

  const pickInstrument = (id: string) => {
    setInstId(id);
    setLevel(START[id]!);
    setTyped('');
    setChecked(null);
  };
  const newSample = () => {
    const [a, b] = RANGE[instId]!;
    setLevel(a + Math.random() * (b - a));
    setTyped('');
    setChecked(null);
  };
  const check = () => {
    const r = checkReading(inst, level, typed);
    setChecked({ ok: r.ok, typed, reason: r.reasonTh });
  };

  // Choose mode
  const [taskId, setTaskId] = useState('t25');
  const [chosen, setChosen] = useState('cylinder-100');
  const task = TASKS.find((t) => t.id === taskId)!;

  // Calc mode
  const [a, setA] = useState('12.11');
  const [b, setB] = useState('0.3');
  const [op, setOp] = useState<Op>('+');
  const result = combine(op, a, b);

  let summary: string;
  let readouts: Readout[];
  let picture: React.ReactNode;
  let controls: React.ReactNode;

  if (mode === 'read') {
    summary = measurementSummary({ inst, level, checked: checked && { ok: checked.ok, typed: checked.typed } });
    readouts = [
      { label: inst.kind === 'balance' ? 'ความละเอียดหน้าจอ' : 'ขีดสเกลช่องละ', value: String(inst.division), unit: inst.unit },
      { label: 'บันทึกถึงหลัก', value: String(reading.estimatedPlace), unit: inst.unit },
      { label: 'ค่าที่ถูก', value: checked ? reading.reading : 'ตรวจคำตอบก่อน', unit: checked ? inst.unit : undefined, highlight: Boolean(checked) },
      { label: 'ค่าคลาดเคลื่อน Class A', value: reading.tolerance === null ? '—' : `±${reading.tolerance}`, unit: reading.tolerance === null ? undefined : inst.unit },
    ];
    picture =
      inst.kind === 'balance' ? (
        <div role="img" aria-label={`หน้าจอ${inst.nameTh}แสดง ${reading.reading} กรัม`} className="grid place-items-center rounded-md border border-line bg-surface-2 py-12">
          <div className="cie-num rounded-md bg-text px-6 py-4 text-[2.2rem] tracking-wider text-bg" aria-hidden="true">
            {reading.reading} g
          </div>
        </div>
      ) : (
        <div className="rounded-md border border-line bg-surface-2 p-3">
          <GlasswareScale
            level={level}
            division={inst.division!}
            labelEvery={inst.kind === 'cylinder' && inst.division === 1 ? 5 : 10}
            increasesDownward={Boolean(inst.increasesDownward)}
            unit={inst.unit}
            label={describeLevel(inst, level)}
          />
        </div>
      );
    controls = (
      <>
        <Radio legend="อุปกรณ์" value={instId} options={READABLE.map((id) => ({ id, label: instrument(id).nameTh }))} onChange={pickInstrument} />
        <div className="grid gap-2">
          <label htmlFor={readingId} className="text-[0.92rem] font-medium">
            ค่าที่อ่านได้ ({inst.unit})
          </label>
          <div className="flex gap-2">
            <input
              id={readingId}
              inputMode="decimal"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && check()}
              className="cie-num min-h-11 w-32 rounded-sm border border-line-strong bg-surface px-3"
            />
            <Button onClick={check} icon="check">
              ตรวจคำตอบ
            </Button>
          </div>
          {checked ? (
            <p className={clsx('flex items-start gap-1.5 text-[0.9rem]', checked.ok ? 'text-ok-ink' : 'text-bad-ink')}>
              <Icon name={checked.ok ? 'check' : 'cross'} size={18} className='mt-0.5 shrink-0' />
              {checked.reason}
            </p>
          ) : (
            <p className="text-[0.82rem] text-muted">ยอมรับหลักที่ประมาณคลาดได้ ±{ESTIMATE_LENIENCY_STEPS} หน่วยในหลักนั้น</p>
          )}
          <Button variant="outline" icon="reset" onClick={newSample}>
            {inst.kind === 'balance' ? 'ชั่งตัวอย่างใหม่' : 'เติมของเหลวปริมาณใหม่'}
          </Button>
        </div>
        {inst.kind !== 'balance' ? <p className="text-[0.82rem] text-muted">ขีดสเกลของอุปกรณ์ในเครื่องจำลองนี้ออกแบบให้ช่องละ {inst.division} mL</p> : null}
      </>
    );
  } else if (mode === 'choose') {
    const best = TASKS.find((t) => t.id === taskId)!;
    summary = selectionSummary(best.volume, best.use, chosen);
    const c = instrument(chosen);
    readouts = [
      { label: 'อุปกรณ์ที่เลือก', value: c.nameTh },
      { label: 'ค่าคลาดเคลื่อน Class A', value: `±${c.toleranceClassA}`, unit: 'mL' },
    ];
    picture = (
      <div className="rounded-md border border-line bg-surface-2 p-4">
        <p className="font-semibold">งาน</p>
        <p className="mt-1">{task.label}</p>
        <p className="mt-3 text-[0.88rem] text-muted">เลือกอุปกรณ์ที่ทำงานนี้ได้แม่นที่สุด ระบบจะเทียบจากค่าคลาดเคลื่อนที่ยอมรับของอุปกรณ์ Class A</p>
      </div>
    );
    controls = (
      <>
        <Radio legend="งาน" value={taskId} options={TASKS.map((t) => ({ id: t.id, label: t.label }))} onChange={setTaskId} />
        <Radio legend="อุปกรณ์" value={chosen} options={GLASS.map((g) => ({ id: g.id, label: g.nameTh }))} onChange={setChosen} />
      </>
    );
  } else {
    const ok = !('error' in result);
    const sf = (s: string) => {
      const r = countSigFigs(s);
      return 'count' in r ? `${r.count}${r.ambiguous ? ' (กำกวม)' : ''}` : '—';
    };
    summary = ok ? `${a} ${op} ${b} = ${result.value} · ${result.explanationTh}` : result.error;
    readouts = [
      { label: 'ผลลัพธ์', value: ok ? result.value : '—', highlight: true },
      { label: 'กฎที่ใช้', value: ok ? (result.rule === 'decimal-places' ? 'ตำแหน่งทศนิยม' : 'จำนวนเลขนัยสำคัญ') : '—' },
      { label: 'เลขนัยสำคัญของค่าแรก', value: sf(a) },
      { label: 'เลขนัยสำคัญของค่าที่สอง', value: sf(b) },
    ];
    picture = (
      <div className="cie-num grid place-items-center rounded-md border border-line bg-surface-2 py-10 text-[1.6rem]" aria-hidden="true">
        {a || '?'} {op} {b || '?'} = {ok ? result.value : '?'}
      </div>
    );
    controls = (
      <div className="grid gap-3">
        <label className="grid gap-1 text-[0.92rem] font-medium">
          ค่าที่ 1
          <input value={a} onChange={(e) => setA(e.target.value)} inputMode="decimal" className="cie-num min-h-11 rounded-sm border border-line-strong bg-surface px-3" />
        </label>
        <Radio legend="การคำนวณ" value={op} options={(['+', '-', '×', '÷'] as Op[]).map((o) => ({ id: o, label: { '+': 'บวก (+)', '-': 'ลบ (−)', '×': 'คูณ (×)', '÷': 'หาร (÷)' }[o] }))} onChange={setOp} />
        <label className="grid gap-1 text-[0.92rem] font-medium">
          ค่าที่ 2
          <input value={b} onChange={(e) => setB(e.target.value)} inputMode="decimal" className="cie-num min-h-11 rounded-sm border border-line-strong bg-surface px-3" />
        </label>
      </div>
    );
  }

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      extraControls={controls}
      equations={[
        'อ่านเครื่องแก้ว: ประมาณถึง 1/10 ของช่องสเกลที่เล็กที่สุด',
        'บวก/ลบ: ทศนิยมเท่ากับค่าที่มีทศนิยมน้อยที่สุด',
        'คูณ/หาร: เลขนัยสำคัญเท่ากับค่าที่มีน้อยที่สุด',
        'ปัดเลข: ตัวที่ตัดทิ้งตั้งแต่ 5 ขึ้นไปปัดขึ้น',
      ]}
    >
      <Radio legend="โหมด" value={mode} options={MODES} onChange={setMode} />
      {picture}
    </SimulatorShell>
  );
}
