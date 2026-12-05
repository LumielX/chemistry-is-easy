'use client';

import { useId, useState } from 'react';
import { participants } from '@/lib/chemistry-engine/equilibrium';
import { prettyFormula } from '@/lib/chemistry-engine/formula/pretty';
import { ICE_PRESETS, combineSteps, fmt, iceFromK, kExpression, kFromMeasurement, toEquation, type KStep } from '@/lib/simulators/ice-table';
import { getSimulator } from '@/lib/simulators/registry';
import type { Preset, Readout } from '@/lib/simulators/types';
import { ChoiceGroup } from '../Controls';
import { SimulatorShell } from '../SimulatorShell';

type Mode = 'from-k' | 'from-data' | 'combine';
const MODES: { id: Mode; label: string }[] = [
  { id: 'from-k', label: 'หาความเข้มข้นที่สมดุลจาก K' },
  { id: 'from-data', label: 'หา K จากความเข้มข้นที่วัดได้' },
  { id: 'combine', label: 'K ของปฏิกิริยาหลายขั้นตอน' },
];
const PRESETS: Preset[] = ICE_PRESETS.map((p) => ({ id: p.id, label: p.label, description: p.note, values: {} }));
const INPUT = 'cie-num min-h-11 w-full min-w-0 rounded-sm border border-line-strong bg-surface px-3';
const FACTORS = [0.5, 1, 2, 3];

const num = (t: string) => (t.trim() === '' ? Number.NaN : Number(t.replace(/\s/g, '').replace('×10^', 'e').replace('x10^', 'e')));

export default function IceTable() {
  const meta = getSimulator('ice-table')!;
  const first = ICE_PRESETS[0]!;
  const [mode, setMode] = useState<Mode>('from-k');
  const [preset, setPreset] = useState<string | null>(first.id);
  const [eqText, setEqText] = useState(first.equation);
  const [kText, setKText] = useState(String(first.K));
  const [initial, setInitial] = useState<Record<string, string>>(first.initial);
  const [measured, setMeasured] = useState<{ species: string; value: string }>(first.measured);
  const [steps, setSteps] = useState<{ equation: string; K: string; factor: number; reversed: boolean }[]>(first.steps);
  const eqId = useId();
  const kId = useId();
  const baseId = useId();

  const parsed = toEquation(eqText);
  const parts = parsed.ok ? participants(parsed.value) : [];
  // An empty box means 0; anything else that is not a number is reported instead of quietly becoming 0.
  const initRaw = parts.map((p) => [p.formula, (initial[p.formula] ?? '').trim() === '' ? 0 : num(initial[p.formula]!)] as const);
  const badInitial = initRaw.find(([, v]) => !Number.isFinite(v));
  const init = Object.fromEntries(initRaw);
  const measuredSpecies = parts.some((p) => p.formula === measured.species) ? measured.species : (parts[0]?.formula ?? '');

  let table: { species: string; I: number; C: string; E: number }[] = [];
  let lines: string[] = [];
  let error: string | null = null;
  let K: number | null = null;
  if (mode === 'combine') {
    const r = combineSteps(steps.map((s): KStep => ({ equation: s.equation, K: num(s.K), factor: s.factor, reversed: s.reversed })));
    if (r.ok) {
      lines = r.value.lines;
      K = r.value.K;
    } else error = r.reasonTh;
  } else if (!parsed.ok) {
    error = parsed.reasonTh;
  } else if (badInitial) {
    error = `ความเข้มข้นเริ่มต้นของ ${prettyFormula(badInitial[0])} ไม่ใช่ตัวเลข (ใช้จุดทศนิยม เช่น 0.50)`;
  } else if (mode === 'from-k') {
    const r = iceFromK(parsed.value, num(kText), init);
    if (r.ok) {
      table = r.value.ice;
      lines = r.value.steps;
      K = r.value.K;
    } else error = r.reasonTh;
  } else {
    const r = kFromMeasurement(parsed.value, init, measuredSpecies, num(measured.value));
    if (r.ok) {
      table = r.value.ice;
      lines = r.value.steps;
      K = r.value.K;
    } else error = r.reasonTh;
  }

  const summary = error
    ? `คำนวณไม่ได้: ${error}`
    : mode === 'combine'
      ? `K ของปฏิกิริยารวม = ${fmt(K!)}`
      : `${parsed.ok ? kExpression(parsed.value) : ''} · ${mode === 'from-k' ? 'ที่สมดุล ' + table.map((r) => `[${prettyFormula(r.species)}] = ${fmt(r.E)}`).join(', ') + ' mol/dm³' : `K = ${fmt(K!)}`}`;

  const readouts: Readout[] = error
    ? [{ label: 'ผล', value: 'คำนวณไม่ได้' }]
    : mode === 'from-k'
      ? table.map((r) => ({ label: `[${prettyFormula(r.species)}] ที่สมดุล`, value: fmt(r.E), unit: 'mol/dm³', highlight: true }))
      : [{ label: mode === 'combine' ? 'K ของปฏิกิริยารวม' : 'K', value: fmt(K!), highlight: true }];

  return (
    <SimulatorShell
      meta={meta}
      summary={summary}
      readouts={readouts}
      presets={PRESETS}
      activePreset={preset}
      onPreset={(id) => {
        const p = ICE_PRESETS.find((x) => x.id === id)!;
        setPreset(id);
        setEqText(p.equation);
        setKText(String(p.K));
        setInitial(p.initial);
        setMeasured(p.measured);
        setSteps(p.steps);
      }}
      equations={[
        'K = [ผลิตภัณฑ์]^สัมประสิทธิ์ ÷ [สารตั้งต้น]^สัมประสิทธิ์ (ไม่รวมของแข็งและของเหลว)',
        'C ของแต่ละสาร = สัมประสิทธิ์ × x (สารตั้งต้นลบ ผลิตภัณฑ์บวก)',
        'กลับสมการ: K ใหม่ = 1 ÷ K · คูณสมการด้วย n: K ใหม่ = Kⁿ · รวมสมการ: คูณค่า K',
        'สมการใน x แก้ด้วยวิธีเชิงตัวเลข (พหุนามดีกรีไม่เกิน 4) และเลือกเฉพาะค่าที่ทำให้ความเข้มข้นไม่ติดลบ',
      ]}
      extraControls={
        <div className="grid gap-4">
          <ChoiceGroup legend="สิ่งที่ต้องการหา" value={mode} options={MODES} onChange={setMode} />
          {mode !== 'combine' && (
            <>
              <label htmlFor={eqId} className="grid gap-1 text-[0.9rem] font-medium">
                สมการ (พิมพ์ &lt;=&gt; แทน ⇌)
                <input id={eqId} value={eqText} onChange={(e) => {
                    setPreset(null);
                    setEqText(e.target.value);
                  }} autoCapitalize="none" spellCheck={false} className={`${INPUT} font-mono`} />
              </label>
              {mode === 'from-k' && (
                <label htmlFor={kId} className="grid gap-1 text-[0.9rem] font-medium">
                  ค่า K
                  <input id={kId} value={kText} inputMode="decimal" onChange={(e) => {
                      setPreset(null);
                      setKText(e.target.value);
                    }} className={INPUT} />
                </label>
              )}
              {parts.length > 0 && (
                <fieldset className="grid gap-2">
                  <legend className="mb-1 text-[0.85rem] font-semibold text-muted">ความเข้มข้นเริ่มต้น (mol/dm³)</legend>
                  {parts.map((p) => (
                    <label key={p.formula} htmlFor={`${baseId}-${p.formula}`} className="grid grid-cols-[5rem_1fr] items-center gap-2 text-[0.9rem]">
                      [{prettyFormula(p.formula)}]₀
                      <input id={`${baseId}-${p.formula}`} value={initial[p.formula] ?? '0'} inputMode="decimal" onChange={(e) => {
                          setPreset(null);
                          setInitial((s) => ({ ...s, [p.formula]: e.target.value }));
                        }} className={INPUT} />
                    </label>
                  ))}
                </fieldset>
              )}
              {mode === 'from-data' && parts.length > 0 && (
                <fieldset className="grid gap-2">
                  <legend className="mb-1 text-[0.85rem] font-semibold text-muted">ความเข้มข้นที่วัดได้เมื่อถึงสมดุล</legend>
                  <select aria-label="สารที่วัด" value={measuredSpecies} onChange={(e) => setMeasured((m) => ({ ...m, species: e.target.value }))} className={INPUT}>
                    {parts.map((p) => (
                      <option key={p.formula} value={p.formula}>
                        {prettyFormula(p.formula)}
                      </option>
                    ))}
                  </select>
                  <input aria-label="ความเข้มข้นที่สมดุล (mol/dm³)" value={measured.value} inputMode="decimal" onChange={(e) => setMeasured((m) => ({ ...m, value: e.target.value }))} className={INPUT} />
                </fieldset>
              )}
            </>
          )}
          {mode === 'combine' && (
            <div className="grid gap-3">
              {steps.map((s, i) => (
                <fieldset key={i} className="grid gap-2 rounded-sm border border-line p-3">
                  <legend className="px-1 text-[0.85rem] font-semibold text-muted">ขั้นที่ {i + 1}</legend>
                  <input aria-label={`สมการขั้นที่ ${i + 1}`} value={s.equation} onChange={(e) => setSteps((st) => st.map((x, j) => (j === i ? { ...x, equation: e.target.value } : x)))} className={`${INPUT} font-mono`} />
                  <input aria-label={`K ของขั้นที่ ${i + 1}`} value={s.K} inputMode="decimal" onChange={(e) => setSteps((st) => st.map((x, j) => (j === i ? { ...x, K: e.target.value } : x)))} className={INPUT} />
                  <select aria-label={`คูณสมการขั้นที่ ${i + 1} ด้วย`} value={s.factor} onChange={(e) => setSteps((st) => st.map((x, j) => (j === i ? { ...x, factor: Number(e.target.value) } : x)))} className={INPUT}>
                    {FACTORS.map((f) => (
                      <option key={f} value={f}>
                        คูณสมการด้วย {f === 0.5 ? '½' : f}
                      </option>
                    ))}
                  </select>
                  <label className="flex min-h-11 items-center gap-2 text-[0.9rem]">
                    <input type="checkbox" checked={s.reversed} onChange={(e) => setSteps((st) => st.map((x, j) => (j === i ? { ...x, reversed: e.target.checked } : x)))} className="h-4 w-4" />
                    กลับสมการ
                  </label>
                </fieldset>
              ))}
            </div>
          )}
        </div>
      }
    >
      {error ? (
        <p role="status" className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 text-[0.95rem]">
          {error}
        </p>
      ) : (
        <>
          {table.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[20rem] text-[0.92rem]">
                <caption className="mb-1 text-left text-[0.85rem] font-semibold text-muted">ตาราง ICE (mol/dm³)</caption>
                <thead>
                  <tr className="border-b border-line text-left text-muted">
                    <th scope="col" className="py-1 pr-2 font-medium">
                      แถว
                    </th>
                    {table.map((r) => (
                      <th key={r.species} scope="col" className="py-1 pr-2 font-medium">
                        [{prettyFormula(r.species)}]
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(['I', 'C', 'E'] as const).map((row) => (
                    <tr key={row} className="border-b border-line last:border-0">
                      <th scope="row" className="py-1 pr-2 text-left font-medium">
                        {row === 'I' ? 'I เริ่มต้น' : row === 'C' ? 'C เปลี่ยนแปลง' : 'E สมดุล'}
                      </th>
                      {table.map((r) => (
                        <td key={r.species} className="cie-num py-1 pr-2">
                          {row === 'C' ? r.C : fmt(r[row])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ol className="grid list-decimal gap-1.5 pl-6 text-[0.95rem]">
            {lines.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ol>
        </>
      )}
    </SimulatorShell>
  );
}
