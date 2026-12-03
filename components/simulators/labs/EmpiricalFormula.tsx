'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ELEMENT_BY_SYMBOL } from '@/lib/chemistry-engine/data/elements';
import { EXAMPLES, analyse, empiricalSummary, examplePercents, sub } from '@/lib/simulators/empirical-formula';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

type Mode = 'percent' | 'mass';
interface Row {
  symbol: string;
  value: string;
}

const PRESETS: Preset[] = EXAMPLES.map((e) => ({ id: e.id, label: e.nameTh, description: sub(e.molecular), values: {} }));
const INPUT = 'cie-num min-h-11 w-full min-w-0 rounded-sm border border-line-strong bg-surface px-3';
const fmt = (x: number, d: number) => (Number.isFinite(x) ? String(Number(x.toFixed(d))) : '–');

function fromExample(id: string) {
  const ex = EXAMPLES.find((e) => e.id === id)!;
  return {
    rows: examplePercents(ex).map((p) => ({ symbol: p.symbol, value: p.value.toFixed(1) })),
    molarMass: ex.molarMass === null ? '' : String(ex.molarMass),
  };
}

export default function EmpiricalFormula() {
  const meta = getSimulator('empirical-formula')!;
  const first = fromExample(EXAMPLES[0]!.id);
  const [preset, setPreset] = useState<string | null>(EXAMPLES[0]!.id);
  const [mode, setMode] = useState<Mode>('percent');
  const [rows, setRows] = useState<Row[]>(first.rows);
  const [molarMass, setMolarMass] = useState(first.molarMass);
  const mmId = useId();

  const parts = rows.map((r) => ({ symbol: r.symbol.trim(), value: Number(r.value) }));
  const mm = Number(molarMass);
  const a = analyse(parts, mode, molarMass.trim() && mm > 0 ? mm : null);
  const summary = empiricalSummary(a);
  const e = a.empirical.ok ? a.empirical.value : null;

  const pick = (id: string) => {
    const next = fromExample(id);
    setPreset(id);
    setMode('percent');
    setRows(next.rows);
    setMolarMass(next.molarMass);
  };
  const edit = (i: number, patch: Partial<Row>) => {
    setPreset(null);
    setRows((rs) => rs.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  };

  const readouts: Readout[] = [
    ...(mode === 'percent'
      ? [{ label: 'ร้อยละรวม', value: fmt(a.percentSum, 2), unit: '%', hint: Math.abs(a.percentSum - 100) > 0.5 ? 'ต้องรวมได้ 100 ± 0.5' : undefined }]
      : []),
    { label: 'สูตรเอมพิริคัล', value: e ? sub(e.formula) : '–', highlight: !!e },
    { label: 'ตัวคูณให้เป็นจำนวนเต็ม', value: e ? `× ${e.multiplier}` : '–' },
    {
      label: 'สูตรโมเลกุล',
      value: a.molecular?.ok ? sub(a.molecular.value.formula) : '–',
      hint: a.molecular ? (a.molecular.ok ? `n = ${a.molecular.value.n}` : 'n ไม่ใกล้จำนวนเต็ม') : 'ใส่มวลโมเลกุลเพื่อหา',
    },
  ];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={pick}
      equations={[
        'จำนวนโมลของธาตุ = มวล (g) ÷ มวลอะตอม',
        'ถ้าโจทย์ให้ร้อยละ ให้คิดจากสาร 100 g (ร้อยละ = มวลเป็นกรัม)',
        'หารทุกค่าด้วยจำนวนโมลที่น้อยที่สุด ถ้ายังไม่เป็นจำนวนเต็มให้คูณด้วย 2, 3 หรือ 4',
        'สูตรโมเลกุล = (สูตรเอมพิริคัล)n โดย n = มวลโมเลกุล ÷ มวลสูตรเอมพิริคัล',
        'ตัวอย่างคิดร้อยละจากสูตรของสารด้วยมวลอะตอมมาตรฐาน IUPAC แล้วปัดเป็นทศนิยม 1 ตำแหน่ง',
      ]}
      extraControls={
        <ChoiceGroup
          legend="ข้อมูลที่โจทย์ให้"
          value={mode}
          options={[
            { id: 'percent', label: 'ร้อยละโดยมวล' },
            { id: 'mass', label: 'มวลของแต่ละธาตุ (g)' },
          ]}
          onChange={(m) => {
            setPreset(null);
            setMode(m);
          }}
        />
      }
    >
      <fieldset className="grid gap-3">
        <legend className="mb-1 text-[0.9rem] font-semibold">ธาตุในสาร (2–4 ธาตุ)</legend>
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-end gap-2">
            <label className="grid gap-1 text-[0.85rem] text-muted">
              <span>
                ธาตุ<span className="sr-only"> แถวที่ {i + 1}</span>
              </span>
              <input value={r.symbol} onChange={(ev) => edit(i, { symbol: ev.target.value })} className={INPUT} autoCapitalize="none" spellCheck={false} />
            </label>
            <label className="grid gap-1 text-[0.85rem] text-muted">
              <span>
                {mode === 'percent' ? 'ร้อยละโดยมวล (%)' : 'มวล (g)'}
                <span className="sr-only"> แถวที่ {i + 1}</span>
              </span>
              <input value={r.value} onChange={(ev) => edit(i, { value: ev.target.value })} inputMode="decimal" className={INPUT} />
            </label>
            <Button
              variant="ghost"
              icon="close"
              onClick={() => {
                setPreset(null);
                setRows((rs) => rs.filter((_, k) => k !== i));
              }}
              disabled={rows.length <= 2}
              aria-label={`ลบธาตุแถวที่ ${i + 1}`}
            />
          </div>
        ))}
        <div className="flex flex-wrap items-end gap-3">
          <Button
            variant="secondary"
            icon="plus"
            disabled={rows.length >= 4}
            onClick={() => {
              setPreset(null);
              setRows((rs) => [...rs, { symbol: '', value: '' }]);
            }}
          >
            เพิ่มธาตุ
          </Button>
          <label htmlFor={mmId} className="grid gap-1 text-[0.85rem] text-muted">
            มวลโมเลกุล (g/mol) ถ้าโจทย์ให้
            <input id={mmId} value={molarMass} onChange={(ev) => setMolarMass(ev.target.value)} inputMode="decimal" className={`${INPUT} w-40`} />
          </label>
        </div>
      </fieldset>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] text-[0.9rem]">
          <caption className="mb-1 text-left text-[0.85rem] font-semibold text-muted">ขั้นตอนการคำนวณ</caption>
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th scope="col" className="py-1 pr-2 font-medium">ธาตุ</th>
              <th scope="col" className="py-1 pr-2 font-medium">มวลอะตอม</th>
              <th scope="col" className="py-1 pr-2 font-medium">โมล</th>
              <th scope="col" className="py-1 pr-2 font-medium">÷ ค่าน้อยสุด</th>
              <th scope="col" className="py-1 font-medium">ตัวห้อย</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p, i) => {
              const row = e?.ratios[i];
              const w = ELEMENT_BY_SYMBOL.get(p.symbol)?.atomicWeight;
              return (
                <tr key={i} className="border-b border-line last:border-0">
                  <th scope="row" className="py-1 pr-2 text-left font-medium">{p.symbol || '–'}</th>
                  <td className="cie-num py-1 pr-2">{w ?? '–'}</td>
                  <td className="cie-num py-1 pr-2">{w && Number.isFinite(p.value) ? `${rows[i]!.value.trim()} ÷ ${w} = ${fmt(p.value / w, 4)}` : '–'}</td>
                  <td className="cie-num py-1 pr-2">{row ? fmt(row.ratio, 3) : '–'}</td>
                  <td className="cie-num py-1">{row ? (e!.multiplier === 1 ? row.multiplied : `${fmt(row.ratio, 3)} × ${e!.multiplier} ≈ ${row.multiplied}`) : '–'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!a.empirical.ok && (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.92rem]">
          {a.empirical.reasonTh}
        </p>
      )}
    </SimulatorShell>
  );
}
